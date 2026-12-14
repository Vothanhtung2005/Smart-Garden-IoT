
from flask import Flask, render_template, request, jsonify
import requests
import os
from dotenv import load_dotenv

# Đọc cấu hình từ file .env
load_dotenv()

app = Flask(__name__)

DUONG_DAN_SUPABASE = os.getenv("SUPABASE_URL", "").rstrip("/")
KHOA_SUPABASE = os.getenv("SUPABASE_KEY")


# ==========================================
# KIỂM TRA VÀ KẾT NỐI SUPABASE
# ==========================================

def kiem_tra_cau_hinh():
    return bool(DUONG_DAN_SUPABASE and KHOA_SUPABASE)


def tao_header():
    return {
        "apikey": KHOA_SUPABASE,
        "Authorization": "Bearer " + KHOA_SUPABASE,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }


def loi_supabase(ket_qua):
    return jsonify({
        "thanh_cong": False,
        "thong_bao": ket_qua.text
    }), ket_qua.status_code


# ==========================================
# TRANG CHỦ
# ==========================================

@app.route("/")
def trang_chu():
    return render_template("index.html")


# ==========================================
# LẤY DANH SÁCH CÂY
# ==========================================

@app.route("/api/cay", methods=["GET"])
def lay_danh_sach_cay():

    if not kiem_tra_cau_hinh():
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Chưa cấu hình Supabase."
        }), 500

    duong_dan = (
        DUONG_DAN_SUPABASE
        + "/rest/v1/plants?select=*&order=id.desc"
    )

    try:
        ket_qua = requests.get(
            duong_dan,
            headers=tao_header(),
            timeout=15
        )

        if ket_qua.status_code != 200:
            return loi_supabase(ket_qua)

        return jsonify(ket_qua.json())

    except requests.exceptions.RequestException as loi:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": str(loi)
        }), 500


# ==========================================
# THÊM CÂY
# ==========================================

@app.route("/api/cay", methods=["POST"])
def them_cay():

    if not kiem_tra_cau_hinh():
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Chưa cấu hình Supabase."
        }), 500

    du_lieu = request.get_json(silent=True) or {}

    ten_cay = str(du_lieu.get("name", "")).strip()
    vi_tri = str(du_lieu.get("location", "")).strip()
    nguong_am = du_lieu.get("moisture_threshold")
    che_do = du_lieu.get("mode", "AUTO")

    if not ten_cay or not vi_tri:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Vui lòng nhập tên cây và vị trí."
        }), 400

    if che_do not in ["AUTO", "MANUAL"]:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Chế độ không hợp lệ."
        }), 400

    try:
        nguong_am = int(nguong_am)

        if nguong_am < 0 or nguong_am > 100:
            raise ValueError()

    except (TypeError, ValueError):
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Ngưỡng độ ẩm phải từ 0 đến 100."
        }), 400

    cay_moi = {
        "name": ten_cay,
        "location": vi_tri,
        "moisture_threshold": nguong_am,
        "mode": che_do,
        "pump_on": False
    }

    duong_dan = DUONG_DAN_SUPABASE + "/rest/v1/plants"

    try:
        ket_qua = requests.post(
            duong_dan,
            headers=tao_header(),
            json=cay_moi,
            timeout=15
        )

        if ket_qua.status_code not in [200, 201]:
            return loi_supabase(ket_qua)

        return jsonify({
            "thanh_cong": True,
            "thong_bao": "Thêm cây thành công."
        })

    except requests.exceptions.RequestException as loi:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": str(loi)
        }), 500


# ==========================================
# SỬA THÔNG TIN CÂY VÀ CHUYỂN CHẾ ĐỘ
# ==========================================

@app.route("/api/cay/<int:ma_cay>", methods=["PUT"])
def sua_cay(ma_cay):

    if not kiem_tra_cau_hinh():
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Chưa cấu hình Supabase."
        }), 500

    du_lieu = request.get_json(silent=True) or {}

    du_lieu_cap_nhat = {}

    # Cập nhật tên cây
    if "name" in du_lieu:
        ten_cay = str(du_lieu["name"]).strip()

        if not ten_cay:
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Tên cây không được để trống."
            }), 400

        du_lieu_cap_nhat["name"] = ten_cay

    # Cập nhật vị trí
    if "location" in du_lieu:
        vi_tri = str(du_lieu["location"]).strip()

        if not vi_tri:
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Vị trí không được để trống."
            }), 400

        du_lieu_cap_nhat["location"] = vi_tri

    # Cập nhật ngưỡng độ ẩm
    if "moisture_threshold" in du_lieu:
        try:
            nguong_am = int(du_lieu["moisture_threshold"])

            if nguong_am < 0 or nguong_am > 100:
                raise ValueError()

            du_lieu_cap_nhat["moisture_threshold"] = nguong_am

        except (TypeError, ValueError):
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Ngưỡng độ ẩm phải từ 0 đến 100."
            }), 400

    # Cập nhật chế độ
    if "mode" in du_lieu:
        che_do = du_lieu["mode"]

        if che_do not in ["AUTO", "MANUAL"]:
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Chế độ không hợp lệ."
            }), 400

        du_lieu_cap_nhat["mode"] = che_do

        # Khi chuyển sang AUTO, tắt bơm trước.
        # ESP32 sẽ tự quyết định trạng thái bơm ở lần gửi độ ẩm tiếp theo.
        if che_do == "AUTO":
            du_lieu_cap_nhat["pump_on"] = False

    if not du_lieu_cap_nhat:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Không có thông tin cần cập nhật."
        }), 400

    duong_dan = (
        DUONG_DAN_SUPABASE
        + "/rest/v1/plants?id=eq."
        + str(ma_cay)
    )

    try:
        ket_qua = requests.patch(
            duong_dan,
            headers=tao_header(),
            json=du_lieu_cap_nhat,
            timeout=15
        )

        if ket_qua.status_code not in [200, 204]:
            return loi_supabase(ket_qua)

        if ket_qua.status_code == 200 and ket_qua.json() == []:
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Không tìm thấy cây cần sửa."
            }), 404

        return jsonify({
            "thanh_cong": True,
            "thong_bao": "Cập nhật cây thành công."
        })

    except requests.exceptions.RequestException as loi:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": str(loi)
        }), 500


# ==========================================
# XÓA CÂY
# ==========================================

@app.route("/api/cay/<int:ma_cay>", methods=["DELETE"])
def xoa_cay(ma_cay):

    if not kiem_tra_cau_hinh():
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Chưa cấu hình Supabase."
        }), 500

    duong_dan = (
        DUONG_DAN_SUPABASE
        + "/rest/v1/plants?id=eq."
        + str(ma_cay)
    )

    try:
        ket_qua = requests.delete(
            duong_dan,
            headers=tao_header(),
            timeout=15
        )

        if ket_qua.status_code not in [200, 204]:
            return loi_supabase(ket_qua)

        if ket_qua.status_code == 200 and ket_qua.json() == []:
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Không tìm thấy cây cần xóa."
            }), 404

        return jsonify({
            "thanh_cong": True,
            "thong_bao": "Xóa cây thành công."
        })

    except requests.exceptions.RequestException as loi:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": str(loi)
        }), 500


# ==========================================
# BẬT / TẮT MÁY BƠM - CHỈ CHO PHÉP MANUAL
# ==========================================

@app.route("/api/cay/<int:ma_cay>/bom", methods=["PATCH"])
def doi_trang_thai_bom(ma_cay):

    if not kiem_tra_cau_hinh():
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Chưa cấu hình Supabase."
        }), 500

    du_lieu = request.get_json(silent=True) or {}
    trang_thai_bom = du_lieu.get("pump_on")

    if not isinstance(trang_thai_bom, bool):
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Trạng thái máy bơm không hợp lệ."
        }), 400

    try:
        # Kiểm tra chế độ hiện tại của cây
        url_kiem_tra = (
            DUONG_DAN_SUPABASE
            + "/rest/v1/plants?id=eq."
            + str(ma_cay)
            + "&select=id,mode"
        )

        phan_hoi = requests.get(
            url_kiem_tra,
            headers=tao_header(),
            timeout=15
        )

        if phan_hoi.status_code != 200:
            return loi_supabase(phan_hoi)

        danh_sach = phan_hoi.json()

        if not danh_sach:
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Không tìm thấy cây."
            }), 404

        cay = danh_sach[0]

        if cay["mode"] != "MANUAL":
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Chỉ được điều khiển máy bơm ở chế độ THỦ CÔNG."
            }), 400

        # Cập nhật trạng thái máy bơm
        url_cap_nhat = (
            DUONG_DAN_SUPABASE
            + "/rest/v1/plants?id=eq."
            + str(ma_cay)
        )

        ket_qua = requests.patch(
            url_cap_nhat,
            headers=tao_header(),
            json={"pump_on": trang_thai_bom},
            timeout=15
        )

        if ket_qua.status_code not in [200, 204]:
            return loi_supabase(ket_qua)

        return jsonify({
            "thanh_cong": True,
            "thong_bao": "Đã cập nhật trạng thái máy bơm.",
            "pump_on": trang_thai_bom
        })

    except requests.exceptions.RequestException as loi:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": str(loi)
        }), 500


# ==========================================
# ESP32 GỬI ĐỘ ẨM VÀ NHẬN LỆNH MÁY BƠM
# ==========================================

@app.route("/api/esp32/cay/<int:ma_cay>/do-am", methods=["POST"])
def esp32_gui_do_am(ma_cay):

    if not kiem_tra_cau_hinh():
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Chưa cấu hình Supabase."
        }), 500

    du_lieu = request.get_json(silent=True) or {}

    try:
        do_am = int(du_lieu.get("moisture_percent"))

        if do_am < 0 or do_am > 100:
            raise ValueError()

    except (TypeError, ValueError):
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Độ ẩm không hợp lệ."
        }), 400

    try:
        # Lấy thông tin cây
        url_lay = (
            DUONG_DAN_SUPABASE
            + "/rest/v1/plants?id=eq."
            + str(ma_cay)
            + "&select=id,mode,moisture_threshold,pump_on"
        )

        phan_hoi = requests.get(
            url_lay,
            headers=tao_header(),
            timeout=15
        )

        if phan_hoi.status_code != 200:
            return loi_supabase(phan_hoi)

        danh_sach = phan_hoi.json()

        if not danh_sach:
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Không tìm thấy cây."
            }), 404

        cay = danh_sach[0]

        che_do = cay["mode"]
        nguong_am = cay["moisture_threshold"]

        # AUTO: tự động điều khiển theo độ ẩm
        if che_do == "AUTO":
            trang_thai_bom = do_am < nguong_am

        # MANUAL: giữ nguyên lệnh điều khiển từ website
        elif che_do == "MANUAL":
            trang_thai_bom = cay["pump_on"]

        else:
            return jsonify({
                "thanh_cong": False,
                "thong_bao": "Chế độ cây không hợp lệ."
            }), 400

        # Cập nhật độ ẩm và trạng thái máy bơm
        url_cap_nhat = (
            DUONG_DAN_SUPABASE
            + "/rest/v1/plants?id=eq."
            + str(ma_cay)
        )

        du_lieu_cap_nhat = {
            "moisture": do_am,
            "pump_on": trang_thai_bom
        }

        ket_qua = requests.patch(
            url_cap_nhat,
            headers=tao_header(),
            json=du_lieu_cap_nhat,
            timeout=15
        )

        if ket_qua.status_code not in [200, 204]:
            return loi_supabase(ket_qua)

        return jsonify({
            "thanh_cong": True,
            "moisture": do_am,
            "pump_on": trang_thai_bom,
            "mode": che_do
        })

    except requests.exceptions.RequestException as loi:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": str(loi)
        }), 500


# ==========================================
# CHUYỂN CHẾ ĐỘ THEO API CŨ NẾU CẦN
# ==========================================

@app.route("/api/cay/<int:ma_cay>/che-do", methods=["PATCH"])
def doi_che_do(ma_cay):

    du_lieu = request.get_json(silent=True) or {}
    che_do_moi = du_lieu.get("mode")

    if che_do_moi not in ["AUTO", "MANUAL"]:
        return jsonify({
            "thanh_cong": False,
            "thong_bao": "Chế độ không hợp lệ."
        }), 400

    # Gọi lại API cập nhật cây
    with app.test_request_context(
        "/api/cay/" + str(ma_cay),
        method="PUT",
        json={"mode": che_do_moi}
    ):
        return sua_cay(ma_cay)


# ==========================================
# CHẠY ỨNG DỤNG
# ==========================================

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )

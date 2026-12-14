
// ==========================================
// BIẾN TOÀN CỤC
// ==========================================

let dangTaiDuLieu = false;


// ==========================================
// HIỂN THỊ THÔNG BÁO
// ==========================================

function hienThongBao(noiDung, mau) {

    const thongBao = document.getElementById("thongBao");

    thongBao.innerText = noiDung;
    thongBao.style.color = mau;
}


// ==========================================
// TẠO Ô TRONG BẢNG
// ==========================================

function taoO(noiDung, className = "") {

    const o = document.createElement("td");

    o.textContent = noiDung;

    if (className) {
        o.className = className;
    }

    return o;
}


// ==========================================
// TẠO NHÃN TRẠNG THÁI
// ==========================================

function taoNhan(noiDung, className) {

    const nhan = document.createElement("span");

    nhan.className = "nhan " + className;
    nhan.textContent = noiDung;

    return nhan;
}


// ==========================================
// CẬP NHẬT THỐNG KÊ
// ==========================================

function capNhatThongKe(danhSachCay) {

    document.getElementById("tongSoCay").textContent =
        danhSachCay.length;

    const soBomBat = danhSachCay.filter(
        cay => cay.pump_on === true
    ).length;

    document.getElementById("soBomBat").textContent =
        soBomBat;

    const soCayAuto = danhSachCay.filter(
        cay => cay.mode === "AUTO"
    ).length;

    document.getElementById("soCayAuto").textContent =
        soCayAuto;
}


// ==========================================
// TẠO DÒNG CÂY MỚI
// ==========================================

function taoDongCay(cay) {

    const dong = document.createElement("tr");

    dong.dataset.id = cay.id;

    const oSTT = taoO("");
    oSTT.className = "stt";

    const oTen = taoO("", "ten-cay");
    const oViTri = taoO("", "vi-tri");
    const oDoAm = taoO("", "do-am");
    const oNguong = taoO("", "nguong-am");

    const oCheDo = document.createElement("td");
    oCheDo.className = "che-do";

    const oBom = document.createElement("td");
    oBom.className = "trang-thai-bom";

    const oThaoTac = document.createElement("td");
    oThaoTac.className = "thao-tac";

    dong.appendChild(oSTT);
    dong.appendChild(oTen);
    dong.appendChild(oViTri);
    dong.appendChild(oDoAm);
    dong.appendChild(oNguong);
    dong.appendChild(oCheDo);
    dong.appendChild(oBom);
    dong.appendChild(oThaoTac);

    return dong;
}


// ==========================================
// CẬP NHẬT MỘT DÒNG CÂY
// ==========================================

function capNhatDongCay(dong, cay, stt) {

    const dangThuCong = cay.mode === "MANUAL";

    // STT
    dong.querySelector(".stt").textContent = stt;

    // Tên cây
    dong.querySelector(".ten-cay").textContent =
        cay.name || "";

    // Vị trí
    dong.querySelector(".vi-tri").textContent =
        cay.location || "";

    // Độ ẩm
    dong.querySelector(".do-am").textContent =
        (cay.moisture ?? 0) + "%";

    // Ngưỡng độ ẩm
    dong.querySelector(".nguong-am").textContent =
        cay.moisture_threshold + "%";


    // Chế độ
    const oCheDo = dong.querySelector(".che-do");

    oCheDo.innerHTML = "";

    if (dangThuCong) {

        oCheDo.appendChild(
            taoNhan("THỦ CÔNG", "nhan-manual")
        );

    } else {

        oCheDo.appendChild(
            taoNhan("AUTO", "nhan-auto")
        );

    }


    // Trạng thái máy bơm
    const oBom = dong.querySelector(".trang-thai-bom");

    oBom.innerHTML = "";

    if (cay.pump_on) {

        oBom.appendChild(
            taoNhan("ĐANG BẬT", "nhan-bat")
        );

    } else {

        oBom.appendChild(
            taoNhan("ĐANG TẮT", "nhan-tat")
        );

    }


    // Các nút thao tác
    const oThaoTac = dong.querySelector(".thao-tac");

    oThaoTac.innerHTML = "";


    // Nút sửa
    const nutSua = document.createElement("button");

    nutSua.type = "button";
    nutSua.className = "nut-sua";
    nutSua.textContent = "Sửa";

    nutSua.onclick = function() {
        suaCay(cay);
    };

    oThaoTac.appendChild(nutSua);


    // Nút xóa
    const nutXoa = document.createElement("button");

    nutXoa.type = "button";
    nutXoa.className = "nut-xoa";
    nutXoa.textContent = "Xóa";

    nutXoa.onclick = function() {
        xoaCay(cay.id, cay.name);
    };

    oThaoTac.appendChild(nutXoa);


    // Nút chuyển chế độ
    const nutCheDo = document.createElement("button");

    nutCheDo.type = "button";
    nutCheDo.className = "nut-che-do";

    nutCheDo.style.marginTop = "6px";
    nutCheDo.style.display = "block";

    nutCheDo.textContent = dangThuCong
        ? "Chuyển AUTO"
        : "Chuyển thủ công";

    nutCheDo.onclick = function() {

        doiCheDo(
            cay.id,
            dangThuCong ? "AUTO" : "MANUAL"
        );

    };

    oThaoTac.appendChild(nutCheDo);


    // Chỉ hiện nút máy bơm khi ở chế độ thủ công
    if (dangThuCong) {

        const nutBom = document.createElement("button");

        nutBom.type = "button";

        nutBom.className = cay.pump_on
            ? "nut-bom nut-tat"
            : "nut-bom";

        nutBom.style.display = "block";
        nutBom.style.marginTop = "6px";

        nutBom.textContent = cay.pump_on
            ? "Tắt bơm"
            : "Bật bơm";

        nutBom.onclick = function() {

            doiTrangThaiBom(cay.id, !cay.pump_on);

        };

        oThaoTac.appendChild(nutBom);
    }
}


// ==========================================
// TẢI DANH SÁCH CÂY
// CẬP NHẬT TỪNG DÒNG, KHÔNG TẢI LẠI TOÀN BỘ
// ==========================================

async function taiDanhSachCay() {

    if (dangTaiDuLieu) return;

    dangTaiDuLieu = true;

    const danhSach = document.getElementById("danhSachCay");

  try {

    const phanHoi = await fetch("/api/cay");

    const duLieu = await phanHoi.json();

    if (!phanHoi.ok || !Array.isArray(duLieu)) {

        if (danhSach.querySelectorAll("tr[data-id]").length === 0) {

            danhSach.innerHTML = "";

            const dong = document.createElement("tr");
            const o = taoO(
                duLieu.thong_bao || "Không tải được dữ liệu."
            );

            o.colSpan = 8;
            o.className = "trang-thai-trong";

            dong.appendChild(o);
            danhSach.appendChild(dong);
        }

        return;
    }

    // XÓA DÒNG "ĐANG TẢI DỮ LIỆU..." KHI TẢI THÀNH CÔNG
    const dongDangTai = [...danhSach.querySelectorAll("tr")].find(dong =>
        dong.textContent.includes("Đang tải dữ liệu")
    );

    if (dongDangTai) {
        dongDangTai.remove();
    }

    // Phần code xử lý danh sách cây bên dưới giữ nguyên

        // Cập nhật thống kê
        capNhatThongKe(duLieu);


        // Nếu chưa có cây
        if (duLieu.length === 0) {

            danhSach.innerHTML = "";

            const dong = document.createElement("tr");
            const o = taoO("Chưa có cây trồng nào.");

            o.colSpan = 8;
            o.className = "trang-thai-trong";

            dong.appendChild(o);
            danhSach.appendChild(dong);

            return;
        }


        // Cập nhật hoặc tạo từng dòng
        duLieu.forEach(function(cay, index) {

            let dong = Array.from(
                danhSach.querySelectorAll("tr[data-id]")
            ).find(
                el => el.dataset.id === String(cay.id)
            );


            // Nếu cây chưa có trong bảng thì tạo mới
            if (!dong) {

                dong = taoDongCay(cay);

                danhSach.appendChild(dong);
            }


            // Cập nhật nội dung dòng
            capNhatDongCay(dong, cay, index + 1);

        });


        // Xóa các dòng không còn trong dữ liệu
        Array.from(
            danhSach.querySelectorAll("tr[data-id]")
        ).forEach(function(dong) {

            const conTonTai = duLieu.some(
                cay => String(cay.id) === dong.dataset.id
            );

            if (!conTonTai) {
                dong.remove();
            }

        });


        // Cập nhật lại STT theo thứ tự hiện tại
        Array.from(
            danhSach.querySelectorAll("tr[data-id]")
        ).forEach(function(dong, index) {

            dong.querySelector(".stt").textContent = index + 1;

        });

    } catch (loi) {

        console.error("Lỗi tải danh sách cây:", loi);

    } finally {

        dangTaiDuLieu = false;

    }
}


// ==========================================
// THÊM CÂY
// ==========================================

async function themCay(suKien) {

    suKien.preventDefault();

    const cayMoi = {

        name: document.getElementById("tenCay").value.trim(),

        location: document.getElementById("viTri").value.trim(),

        moisture_threshold: Number(
            document.getElementById("nguongAm").value
        ),

        mode: document.getElementById("cheDo").value

    };


    try {

        const phanHoi = await fetch("/api/cay", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(cayMoi)

        });


        const ketQua = await phanHoi.json();

        if (!phanHoi.ok) {

            hienThongBao(
                ketQua.thong_bao || "Thêm cây thất bại.",
                "red"
            );

            return;
        }


        hienThongBao("Thêm cây thành công!", "green");

        document.getElementById("formThemCay").reset();

        document.getElementById("nguongAm").value = 40;

        await taiDanhSachCay();

    } catch (loi) {

        hienThongBao("Lỗi kết nối: " + loi.message, "red");

    }
}


// ==========================================
// SỬA CÂY
// ==========================================

async function suaCay(cay) {

    const tenMoi = prompt("Nhập tên cây:", cay.name);

    if (tenMoi === null) return;

    if (tenMoi.trim() === "") {
        alert("Tên cây không được để trống!");
        return;
    }


    const viTriMoi = prompt("Nhập vị trí cây:", cay.location);

    if (viTriMoi === null) return;


    const nguongMoi = prompt(
        "Nhập ngưỡng độ ẩm:",
        cay.moisture_threshold
    );

    if (nguongMoi === null) return;


    if (
        nguongMoi.trim() === "" ||
        isNaN(Number(nguongMoi)) ||
        Number(nguongMoi) < 0 ||
        Number(nguongMoi) > 100
    ) {

        alert("Ngưỡng độ ẩm phải từ 0 đến 100!");

        return;
    }


    const duLieuCapNhat = {

        name: tenMoi.trim(),

        location: viTriMoi.trim(),

        moisture_threshold: Number(nguongMoi)

    };


    if (!viTriMoi.trim()) {
        alert("Vị trí không được để trống!");
        return;
    }


    try {

        const phanHoi = await fetch("/api/cay/" + cay.id, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(duLieuCapNhat)

        });


        const ketQua = await phanHoi.json();

        if (!phanHoi.ok) {

            alert(
                "Lỗi sửa cây: " +
                (ketQua.thong_bao || "Không thành công.")
            );

            return;
        }


        alert("Sửa cây thành công!");

        await taiDanhSachCay();

    } catch (loi) {

        alert("Lỗi kết nối: " + loi.message);

    }
}


// ==========================================
// XÓA CÂY
// ==========================================

async function xoaCay(maCay, tenCay) {

    const xacNhan = confirm(
        "Bạn có chắc chắn muốn xóa cây " + tenCay + " không?"
    );

    if (!xacNhan) return;


    try {

        const phanHoi = await fetch("/api/cay/" + maCay, {

            method: "DELETE"

        });


        const ketQua = await phanHoi.json();

        if (!phanHoi.ok) {

            alert(
                "Lỗi xóa cây: " +
                (ketQua.thong_bao || "Không thành công.")
            );

            return;
        }


        alert("Xóa cây thành công!");

        await taiDanhSachCay();

    } catch (loi) {

        alert("Lỗi kết nối: " + loi.message);

    }
}


// ==========================================
// CHUYỂN CHẾ ĐỘ AUTO / MANUAL
// ==========================================

async function doiCheDo(maCay, cheDoMoi) {

    const tenCheDo = cheDoMoi === "AUTO"
        ? "TỰ ĐỘNG"
        : "THỦ CÔNG";


    const xacNhan = confirm(
        "Bạn có muốn chuyển sang chế độ " + tenCheDo + " không?"
    );

    if (!xacNhan) return;


    try {

        const phanHoi = await fetch("/api/cay/" + maCay, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                mode: cheDoMoi
            })

        });


        const ketQua = await phanHoi.json();

        if (!phanHoi.ok) {

            alert(
                "Lỗi chuyển chế độ: " +
                (ketQua.thong_bao || "Không thành công.")
            );

            return;
        }


        alert("Đã chuyển sang chế độ " + tenCheDo + "!");

        await taiDanhSachCay();

    } catch (loi) {

        alert("Lỗi kết nối: " + loi.message);

    }
}


// ==========================================
// BẬT / TẮT MÁY BƠM
// ==========================================

async function doiTrangThaiBom(maCay, trangThaiMoi) {

    try {

        const phanHoi = await fetch(
            "/api/cay/" + maCay + "/bom",
            {

                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    pump_on: trangThaiMoi
                })

            }
        );


        const ketQua = await phanHoi.json();

        if (!phanHoi.ok) {

            alert(
                "Lỗi điều khiển máy bơm: " +
                (ketQua.thong_bao || "Không thành công.")
            );

            return;
        }


        alert(
            trangThaiMoi
                ? "Đã gửi lệnh bật máy bơm."
                : "Đã gửi lệnh tắt máy bơm."
        );

        await taiDanhSachCay();

    } catch (loi) {

        alert("Lỗi kết nối: " + loi.message);

    }
}


// ==========================================
// GẮN SỰ KIỆN
// ==========================================

document.getElementById("formThemCay")
    .addEventListener("submit", themCay);

document.getElementById("nutTaiLai")
    .addEventListener("click", taiDanhSachCay);


// ==========================================
// TẢI DỮ LIỆU
// ==========================================

taiDanhSachCay();


// Tự động cập nhật mỗi 2 giây
setInterval(taiDanhSachCay, 2000);

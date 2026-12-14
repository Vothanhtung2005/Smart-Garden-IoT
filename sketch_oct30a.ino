
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ================= WIFI =================

const char* ssid = "ThanhTung";
const char* password = "";

// IP may tinh dang chay Python Flask
const char* serverUrl =
  "http://192.168.1.9:5000/api/esp32/cay/1/do-am";

// ================= CHAN ESP32 =================

#define CAM_BIEN_DO_AM 34
#define RELAY_PIN 26

// Relay kich muc LOW (can kiem tra module thuc te)
#define RELAY_ON LOW
#define RELAY_OFF HIGH

// ================= HIEU CHUAN CAM BIEN =================

// Hai gia tri nay can do thuc te khi lap dat
int giaTriDatKho = 3000;
int giaTriDatUot = 1300;

// ================= THOI GIAN =================

unsigned long lanGuiCuoi = 0;
const unsigned long chuKyGui = 3000;

// ================= TRANG THAI =================

bool mayBomDangBat = false;


// Ket noi WiFi
void ketNoiWiFi() {
  Serial.print("Dang ket noi WiFi");

  WiFi.begin(ssid, password);

  int soLan = 0;

  while (WiFi.status() != WL_CONNECTED && soLan < 30) {
    delay(500);
    Serial.print(".");
    soLan++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.println("Ket noi WiFi thanh cong!");
    Serial.print("IP ESP32: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println();
    Serial.println("Khong ket noi duoc WiFi!");
  }
}


// Doc do am dat
int docDoAm() {
  int giaTriADC = analogRead(CAM_BIEN_DO_AM);

  int doAm = map(
    giaTriADC,
    giaTriDatKho,
    giaTriDatUot,
    0,
    100
  );

  doAm = constrain(doAm, 0, 100);

  Serial.print("Gia tri ADC: ");
  Serial.println(giaTriADC);

  Serial.print("Do am dat: ");
  Serial.print(doAm);
  Serial.println("%");

  return doAm;
}


// Dieu khien may bom
void dieuKhienBom(bool trangThai) {
  if (trangThai) {
    digitalWrite(RELAY_PIN, RELAY_ON);
    mayBomDangBat = true;

    Serial.println("MAY BOM: DANG BAT");
  } else {
    digitalWrite(RELAY_PIN, RELAY_OFF);
    mayBomDangBat = false;

    Serial.println("MAY BOM: DANG TAT");
  }
}


// Gui du lieu len Flask va nhan lenh
void guiDuLieuLenServer(int doAm) {

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Mat ket noi WiFi!");
    return;
  }

  HTTPClient http;

  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");

  // Tao JSON gui do am
  StaticJsonDocument<128> duLieuGui;

  duLieuGui["moisture_percent"] = doAm;

  String jsonGui;
  serializeJson(duLieuGui, jsonGui);

  Serial.println("Dang gui du lieu len Flask...");

  int maPhanHoi = http.POST(jsonGui);

  if (maPhanHoi > 0) {

    String phanHoi = http.getString();

    Serial.print("HTTP Status: ");
    Serial.println(maPhanHoi);

    Serial.println(phanHoi);

    if (maPhanHoi == 200) {

      StaticJsonDocument<256> duLieuNhan;

      DeserializationError loi =
        deserializeJson(duLieuNhan, phanHoi);

      if (!loi) {

        bool trangThaiBom =
          duLieuNhan["pump_on"].as<bool>();

        String cheDo =
          duLieuNhan["mode"].as<String>();

        Serial.print("Che do: ");
        Serial.println(cheDo);

        Serial.print("Lenh may bom: ");
        Serial.println(trangThaiBom);

        // Thuc hien lenh tu Flask
        dieuKhienBom(trangThaiBom);

      } else {
        Serial.println("Loi doc JSON!");
      }
    }

  } else {
    Serial.print("Loi gui HTTP: ");
    Serial.println(maPhanHoi);
  }

  http.end();
}


// ================= SETUP =================

void setup() {

  Serial.begin(115200);

  pinMode(RELAY_PIN, OUTPUT);

  // Tat bom ngay khi khoi dong
  dieuKhienBom(false);

  analogReadResolution(12);

  ketNoiWiFi();
}


// ================= LOOP =================

void loop() {

  if (WiFi.status() != WL_CONNECTED) {
    ketNoiWiFi();
  }

  if (WiFi.status() == WL_CONNECTED) {

    unsigned long hienTai = millis();

    if (hienTai - lanGuiCuoi >= chuKyGui) {

      lanGuiCuoi = hienTai;

      // Doc cam bien
      int doAm = docDoAm();

      // Gui len server va nhan lenh may bom
      guiDuLieuLenServer(doAm);
    }
  }

}

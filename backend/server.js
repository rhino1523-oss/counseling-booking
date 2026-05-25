require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 4000;

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.warn("⚠️ SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY가 비어 있습니다. backend/.env 파일을 확인해주세요.");
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

const AVAILABLE_TIMES = ["10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "19:00"];

app.get("/", (req, res) => {
  res.send("상담 예약 백엔드가 실행 중입니다.");
});

app.get("/api/available-times", async (req, res) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ message: "date 값이 필요합니다." });
  }

  const { data, error } = await supabase
    .from("bookings")
    .select("time")
    .eq("date", date);

  if (error) {
    return res.status(500).json({ message: "예약 정보를 불러오지 못했습니다.", detail: error.message });
  }

  const bookedTimes = data.map((booking) => booking.time);
  const availableTimes = AVAILABLE_TIMES.filter((time) => !bookedTimes.includes(time));

  res.json({ date, availableTimes, bookedTimes });
});

app.post("/api/bookings", async (req, res) => {
  const { name, phone, date, time, request } = req.body;

  if (!name || !phone || !date || !time || !request) {
    return res.status(400).json({ message: "이름, 연락처, 날짜, 시간, 신청 내용을 모두 입력해주세요." });
  }

  const { data: existing, error: checkError } = await supabase
    .from("bookings")
    .select("id")
    .eq("date", date)
    .eq("time", time)
    .maybeSingle();

  if (checkError) {
    return res.status(500).json({ message: "예약 가능 여부 확인 중 오류가 발생했습니다.", detail: checkError.message });
  }

  if (existing) {
    return res.status(409).json({ message: "이미 예약된 시간입니다. 다른 시간을 선택해주세요." });
  }

  const { data, error } = await supabase
    .from("bookings")
    .insert([{ name, phone, date, time, request }])
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "방금 다른 사용자가 먼저 예약했습니다. 다른 시간을 선택해주세요." });
    }
    return res.status(500).json({ message: "예약 저장 중 오류가 발생했습니다.", detail: error.message });
  }

  res.status(201).json({ message: "예약이 완료되었습니다.", booking: data });
});

app.get("/api/bookings", async (req, res) => {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, name, phone, date, time, request, created_at")
    .order("date", { ascending: true })
    .order("time", { ascending: true });

  if (error) {
    return res.status(500).json({ message: "예약 목록을 불러오지 못했습니다.", detail: error.message });
  }

  res.json(data);
});

app.listen(PORT, () => {
  console.log(`백엔드 서버 실행 중: http://localhost:${PORT}`);
});

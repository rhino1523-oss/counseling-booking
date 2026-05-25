import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import "./style.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const today = new Date().toISOString().slice(0, 10);

  const [selectedDate, setSelectedDate] = useState(today);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    request: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function fetchAvailableTimes(date) {
    try {
      setLoading(true);
      setMessage("");
      setSelectedTime("");

      const response = await axios.get(`${API_URL}/api/available-times`, {
  params: { date },
});

let times = response.data.availableTimes || [];

const now = new Date();
const today = now.toISOString().split("T")[0];

if (date === today) {
  times = times.filter((time) => {
    const [hour, minute] = time.split(":").map(Number);

    const slotTime = new Date();
    slotTime.setHours(hour, minute, 0, 0);

    return slotTime > now;
  });
}

setAvailableTimes(times);
    } catch (error) {
      setMessage("가능한 시간대를 불러오지 못했습니다. 백엔드 서버가 켜져 있는지 확인해주세요.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAvailableTimes(selectedDate);
  }, [selectedDate]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedTime) {
      setMessage("예약 시간을 선택해주세요.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(`${API_URL}/api/bookings`, {
        ...form,
        date: selectedDate,
        time: selectedTime,
      });

      setMessage(response.data.message);
      setForm({
        name: "",
        phone: "",
        request: "",
      });
      setSelectedTime("");
      await fetchAvailableTimes(selectedDate);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "예약 중 오류가 발생했습니다.";
      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">Counseling Booking</p>
        <h1>상담 예약 신청</h1>
        <p className="description">
          날짜를 선택한 뒤 가능한 시간대를 고르고, 신청 정보를 작성해주세요.
        </p>

        <div className="field">
          <label>상담 날짜</label>
          <input
            type="date"
            min={today}
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </div>

        <div className="field">
          <label>가능한 시간대</label>

          {loading ? (
            <p className="smallText">불러오는 중...</p>
          ) : availableTimes.length > 0 ? (
            <div className="timeGrid">
              {availableTimes.map((time) => (
                <button
                  key={time}
                  type="button"
                  className={selectedTime === time ? "timeButton active" : "timeButton"}
                  onClick={() => setSelectedTime(time)}
                >
                  {time}
                </button>
              ))}
            </div>
          ) : (
            <p className="smallText">선택한 날짜에는 가능한 시간이 없습니다.</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label>신청인 이름</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="예: 홍길동"
            />
          </div>

          <div className="field">
            <label>연락처</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="예: 010-1234-5678"
            />
          </div>

          <div className="field">
            <label>무엇을 신청하고 싶으신가요?</label>
            <textarea
              name="request"
              value={form.request}
              onChange={handleChange}
              placeholder="상담 받고 싶은 내용을 간단히 적어주세요."
              rows="5"
            />
          </div>

          <button className="submitButton" type="submit" disabled={loading}>
            예약 신청하기
          </button>
        </form>

        {message && <p className="message">{message}</p>}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);

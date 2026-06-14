"use client";

import { useState } from "react";

interface FormState {
  title: string;
  description: string;
  location: string;
  startDateTime: string;
  endDateTime: string;
  allDay: boolean;
}

export default function EventForm() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const defaultStart = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:00`;
  const defaultEnd = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours() + 1)}:00`;

  const [form, setForm] = useState<FormState>({
    title: "",
    description: "",
    location: "",
    startDateTime: defaultStart,
    endDateTime: defaultEnd,
    allDay: false,
  });

  const [status, setStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    message?: string;
    link?: string;
  }>({ type: "idle" });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "loading" });

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({ type: "error", message: data.error });
        return;
      }

      setStatus({
        type: "success",
        message: "일정이 등록되었습니다!",
        link: data.htmlLink,
      });
      setForm({
        title: "",
        description: "",
        location: "",
        startDateTime: defaultStart,
        endDateTime: defaultEnd,
        allDay: false,
      });
    } catch {
      setStatus({ type: "error", message: "네트워크 오류가 발생했습니다." });
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          제목 <span className="text-red-500">*</span>
        </label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="일정 제목을 입력하세요"
          required
          className={inputClass}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          name="allDay"
          id="allDay"
          checked={form.allDay}
          onChange={handleChange}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <label htmlFor="allDay" className="text-sm font-medium text-gray-700">
          하루 종일
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            시작 <span className="text-red-500">*</span>
          </label>
          <input
            type={form.allDay ? "date" : "datetime-local"}
            name="startDateTime"
            value={
              form.allDay
                ? form.startDateTime.split("T")[0]
                : form.startDateTime
            }
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            종료 <span className="text-red-500">*</span>
          </label>
          <input
            type={form.allDay ? "date" : "datetime-local"}
            name="endDateTime"
            value={
              form.allDay ? form.endDateTime.split("T")[0] : form.endDateTime
            }
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          장소
        </label>
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="장소를 입력하세요 (선택)"
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          설명
        </label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="일정 설명을 입력하세요 (선택)"
          rows={3}
          className={`${inputClass} resize-none`}
        />
      </div>

      {status.type === "success" && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          <p className="font-medium">{status.message}</p>
          {status.link && (
            <a
              href={status.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-green-600 underline hover:text-green-800"
            >
              구글 캘린더에서 확인하기 →
            </a>
          )}
        </div>
      )}

      {status.type === "error" && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {status.message}
        </div>
      )}

      <button
        type="submit"
        disabled={status.type === "loading"}
        className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 transition"
      >
        {status.type === "loading" ? "등록 중..." : "일정 등록"}
      </button>
    </form>
  );
}

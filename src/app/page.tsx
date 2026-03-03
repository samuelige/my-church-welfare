"use client";

import { useEffect, useMemo, useState } from "react";
import { PaginationControls } from "@/app/components/PaginationControls";
import { StatCard } from "@/app/components/StatCard";

type FormSubmitEvent = Parameters<
  NonNullable<React.ComponentProps<"form">["onSubmit"]>
>[0];

type MemberClass = "Elementary" | "Junior" | "Adult";
type ClassFilter = "All" | MemberClass;

type Member = {
  memberId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  age: number;
  memberClass: MemberClass;
};

type Attendance = {
  attendanceId: string;
  memberId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  memberClass: MemberClass;
  status: "Present" | "Absent";
  notificationStatus: "SENT" | "FAILED" | "SKIPPED";
  serviceDate: string;
  serviceName: string;
};

type Paged<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

const defaultDate = new Date().toISOString().slice(0, 10);

// Pattern: Container + Presentational (Dashboard Container)
export default function Home() {
  const [message, setMessage] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<"members" | "attendance">("members");

  const [serviceDate, setServiceDate] = useState(defaultDate);
  const [serviceName, setServiceName] = useState("Sunday Service");
  const [filterClass, setFilterClass] = useState<ClassFilter>("All");
  const [search, setSearch] = useState("");

  const [membersPage, setMembersPage] = useState(1);
  const [attendancePage, setAttendancePage] = useState(1);

  const [membersResult, setMembersResult] = useState<Paged<Member>>({
    data: [],
    page: 1,
    pageSize: 8,
    total: 0,
    totalPages: 1,
  });

  const [attendanceResult, setAttendanceResult] = useState<Paged<Attendance>>({
    data: [],
    page: 1,
    pageSize: 8,
    total: 0,
    totalPages: 1,
  });

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    address: "",
    age: "",
  });

  const presentCount = useMemo(
    () => attendanceResult.data.filter((r) => r.status === "Present").length,
    [attendanceResult.data]
  );

  const absentCount = useMemo(
    () => attendanceResult.data.filter((r) => r.status === "Absent").length,
    [attendanceResult.data]
  );

  async function loadMembers(page = membersPage) {
    const params = new URLSearchParams({ page: String(page), pageSize: "8", search });
    if (filterClass !== "All") params.set("class", filterClass);

    const response = await fetch(`/api/members?${params.toString()}`);
    const data = (await response.json()) as Paged<Member> & { message?: string };

    if (!response.ok) {
      throw new Error(data.message ?? "Unable to load members");
    }

    setMembersResult(data);
    setMembersPage(data.page);
  }

  async function loadAttendance(page = attendancePage) {
    const params = new URLSearchParams({
      serviceDate,
      page: String(page),
      pageSize: "8",
      search,
    });
    if (filterClass !== "All") params.set("class", filterClass);

    const response = await fetch(`/api/attendance?${params.toString()}`);
    const data = (await response.json()) as Paged<Attendance> & { message?: string };

    if (!response.ok) {
      throw new Error(data.message ?? "Unable to load attendance");
    }

    setAttendanceResult(data);
    setAttendancePage(data.page);
  }

  async function refreshDashboard() {
    setIsBusy(true);
    setMessage("");
    try {
      await Promise.all([loadMembers(1), loadAttendance(1)]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Error loading data");
    } finally {
      setIsBusy(false);
    }
  }

  useEffect(() => {
    void refreshDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceDate, filterClass]);

  function onRegister(event: FormSubmitEvent) {
    event.preventDefault();
    setMessage("");
    setIsBusy(true);

    void (async () => {
      try {
        const response = await fetch("/api/members/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            age: Number(formData.age),
          }),
        });

        const data = (await response.json()) as { message?: string };
        if (!response.ok) throw new Error(data.message ?? "Registration failed");

        setFormData({ firstName: "", lastName: "", phoneNumber: "", address: "", age: "" });
        setMessage("Member registered successfully.");
        await refreshDashboard();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Registration failed");
      } finally {
        setIsBusy(false);
      }
    })();
  }

  async function onMarkPresent(memberId: string) {
    setMessage("");
    setIsBusy(true);
    try {
      const response = await fetch("/api/attendance/mark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, serviceDate, serviceName }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(data.message ?? "Unable to mark present");
      setMessage("Attendance updated in Google Sheets.");
      await refreshDashboard();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to mark present");
    } finally {
      setIsBusy(false);
    }
  }

  async function onFinalizeService() {
    setMessage("");
    setIsBusy(true);
    try {
      const response = await fetch("/api/attendance/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceDate, serviceName }),
      });
      const data = (await response.json()) as {
        message?: string;
        summary?: { presentCount: number; absentCount: number };
      };
      if (!response.ok) throw new Error(data.message ?? "Finalize failed");

      setMessage(
        `Finalized service. Present: ${data.summary?.presentCount ?? 0}, Absent: ${data.summary?.absentCount ?? 0}`
      );
      await refreshDashboard();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Finalize failed");
    } finally {
      setIsBusy(false);
    }
  }

  function exportCsv() {
    const rows = attendanceResult.data;
    const header = [
      "serviceDate",
      "serviceName",
      "memberId",
      "firstName",
      "lastName",
      "memberClass",
      "status",
      "notificationStatus",
    ];
    const body = rows.map((row) => [
      row.serviceDate,
      row.serviceName,
      row.memberId,
      row.firstName,
      row.lastName,
      row.memberClass,
      row.status,
      row.notificationStatus,
    ]);
    const csv = [header, ...body]
      .map((line) => line.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-${serviceDate}-${filterClass.toLowerCase()}-page-${attendanceResult.page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen px-4 py-8 text-slate-900">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="rounded-2xl bg-white/90 p-6 shadow-sm ring-1 ring-slate-100 backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
            Pattern: Facade (Dashboard)
          </p>
          <h1 className="text-2xl font-bold">Attendance Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            SOLID architecture, paginated tables, class filtering, Google Sheets sync, and WhatsApp welfare checks.
          </p>
        </header>

        {message ? <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">{message}</p> : null}

        <section className="grid gap-4 md:grid-cols-4">
          <StatCard title="Members (filtered)" value={membersResult.total} />
          <StatCard title="Attendance Rows" value={attendanceResult.total} />
          <StatCard title="Present (current page)" value={presentCount} tone="green" />
          <StatCard title="Absent (current page)" value={absentCount} tone="red" />
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
            Pattern: Command (actions)
          </p>
          <div className="mt-2 grid gap-3 md:grid-cols-4">
            <input
              type="date"
              value={serviceDate}
              onChange={(e) => setServiceDate(e.target.value)}
              className="rounded-lg border border-slate-300 p-2 text-sm"
            />
            <input
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="Service name"
              className="rounded-lg border border-slate-300 p-2 text-sm"
            />
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value as ClassFilter)}
              className="rounded-lg border border-slate-300 p-2 text-sm"
            >
              <option value="All">All classes</option>
              <option value="Elementary">Elementary</option>
              <option value="Junior">Junior</option>
              <option value="Adult">Adult</option>
            </select>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or phone"
              className="rounded-lg border border-slate-300 p-2 text-sm"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void refreshDashboard()}
              disabled={isBusy}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void onFinalizeService()}
              disabled={isBusy}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Finalize & Notify Absentees
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
            >
              Export CSV (Filtered + Page)
            </button>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <form
            onSubmit={onRegister}
            className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 lg:col-span-2"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
              Pattern: Builder (form state composition)
            </p>
            <h2 className="mt-1 text-lg font-semibold">Member Registration</h2>
            <div className="mt-3 grid gap-3">
              <input
                value={formData.firstName}
                onChange={(e) => setFormData((prev) => ({ ...prev, firstName: e.target.value }))}
                placeholder="First name"
                className="rounded-lg border border-slate-300 p-2"
                required
              />
              <input
                value={formData.lastName}
                onChange={(e) => setFormData((prev) => ({ ...prev, lastName: e.target.value }))}
                placeholder="Last name"
                className="rounded-lg border border-slate-300 p-2"
                required
              />
              <input
                value={formData.phoneNumber}
                onChange={(e) => setFormData((prev) => ({ ...prev, phoneNumber: e.target.value }))}
                placeholder="Phone number"
                className="rounded-lg border border-slate-300 p-2"
                required
              />
              <input
                value={formData.address}
                onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="Address"
                className="rounded-lg border border-slate-300 p-2"
                required
              />
              <input
                type="number"
                min={0}
                value={formData.age}
                onChange={(e) => setFormData((prev) => ({ ...prev, age: e.target.value }))}
                placeholder="Age"
                className="rounded-lg border border-slate-300 p-2"
                required
              />
              <button
                type="submit"
                disabled={isBusy}
                className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white disabled:opacity-50"
              >
                Register Member
              </button>
            </div>
          </form>

          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 lg:col-span-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
                  Pattern: Strategy (tab rendering)
                </p>
                <h2 className="mt-1 text-lg font-semibold">Data Tables</h2>
              </div>
              <div className="flex rounded-lg border border-slate-300 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("members")}
                  className={`rounded-md px-3 py-1 ${
                    activeTab === "members" ? "bg-slate-900 text-white" : "text-slate-600"
                  }`}
                >
                  Members
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("attendance")}
                  className={`rounded-md px-3 py-1 ${
                    activeTab === "attendance" ? "bg-slate-900 text-white" : "text-slate-600"
                  }`}
                >
                  Attendance
                </button>
              </div>
            </div>

            {activeTab === "members" ? (
              <>
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-slate-500">
                        <th className="px-2 py-2">Name</th>
                        <th className="px-2 py-2">Phone</th>
                        <th className="px-2 py-2">Class</th>
                        <th className="px-2 py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {membersResult.data.map((member) => (
                        <tr key={member.memberId} className="border-b border-slate-100">
                          <td className="px-2 py-2">{member.firstName} {member.lastName}</td>
                          <td className="px-2 py-2">{member.phoneNumber}</td>
                          <td className="px-2 py-2">{member.memberClass}</td>
                          <td className="px-2 py-2">
                            <button
                              type="button"
                              onClick={() => void onMarkPresent(member.memberId)}
                              className="rounded-md bg-indigo-100 px-3 py-1 text-indigo-700"
                            >
                              Mark Present
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={membersResult.page}
                  totalPages={membersResult.totalPages}
                  onPrev={() => void loadMembers(Math.max(1, membersResult.page - 1))}
                  onNext={() => void loadMembers(Math.min(membersResult.totalPages, membersResult.page + 1))}
                />
              </>
            ) : (
              <>
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-slate-500">
                        <th className="px-2 py-2">Name</th>
                        <th className="px-2 py-2">Class</th>
                        <th className="px-2 py-2">Status</th>
                        <th className="px-2 py-2">Notification</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendanceResult.data.map((record) => (
                        <tr key={record.attendanceId} className="border-b border-slate-100">
                          <td className="px-2 py-2">{record.firstName} {record.lastName}</td>
                          <td className="px-2 py-2">{record.memberClass}</td>
                          <td className="px-2 py-2">
                            <span
                              className={
                                record.status === "Present" ? "text-green-700" : "text-rose-700"
                              }
                            >
                              {record.status}
                            </span>
                          </td>
                          <td className="px-2 py-2">{record.notificationStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={attendanceResult.page}
                  totalPages={attendanceResult.totalPages}
                  onPrev={() => void loadAttendance(Math.max(1, attendanceResult.page - 1))}
                  onNext={() =>
                    void loadAttendance(
                      Math.min(attendanceResult.totalPages, attendanceResult.page + 1)
                    )
                  }
                />
              </>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}


import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API from "../components/api";
import { getStoredUser, performLogout } from "../utils/auth";

import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Plus,
    Search,
    Clock,
    MapPin,
    Pencil,
    Trash2,
    X,
    CalendarCheck,
    CalendarClock,
    AlertCircle,
    Loader2,
    RefreshCw
} from "lucide-react";

const CATEGORIES = ["Meeting", "Deadline", "Personal", "Other"];
const PRIORITIES = ["Low", "Medium", "High"];

const EMPTY_FORM = {
    title: "",
    description: "",
    startDate: "",
    startTime: "09:00",
    endDate: "",
    endTime: "10:00",
    category: "Meeting",
    priority: "Medium",
    location: "",
    allDay: false
};

const CATEGORY_STYLES = {
    Meeting: "bg-blue-50 text-blue-700 border-blue-200",
    Deadline: "bg-red-50 text-red-700 border-red-200",
    Personal: "bg-purple-50 text-purple-700 border-purple-200",
    Other: "bg-emerald-50 text-emerald-700 border-emerald-200"
};

const PRIORITY_STYLES = {
    Low: "text-emerald-700",
    Medium: "text-amber-700",
    High: "text-red-700"
};

function pad(value) {
    return String(value).padStart(2, "0");
}

function dateKey(date) {
    return [
        date.getFullYear(),
        pad(date.getMonth() + 1),
        pad(date.getDate())
    ].join("-");
}

function formatDate(date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    }).format(date);
}

function formatTime(date) {
    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit"
    }).format(date);
}

function getEventDate(value) {
    return new Date(value);
}

function getWeekStart(date) {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    result.setDate(result.getDate() - result.getDay());
    return result;
}

function getFormDate(value) {
    const date = new Date(value);

    return {
        date: dateKey(date),
        time: `${pad(date.getHours())}:${pad(date.getMinutes())}`
    };
}

function Calendar() {
    const navigate = useNavigate();

    const [userdata] = useState(() => getStoredUser());

    const navigationItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: "⌂",
            end: true
        },
        {
            name: "Projects",
            path: "/projects",
            icon: "📁"
        },
        {
            name: "Tasks",
            path: "/tasks",
            icon: "✓"
        },
        {
            name: "Calendar",
            path: "/calendar",
            icon: "📅"
        },
        {
            name: "Clients",
            path: "/clients",
            icon: "👥"
        },
        {
            name: "Team",
            path: "/team",
            icon: "🤝"
        },
        {
            name: "Settings",
            path: "/settings",
            icon: "⚙"
        }
    ];

    const initials = userdata?.name
        ? userdata.name.charAt(0).toUpperCase()
        : "U";

    const [events, setEvents] = useState([]);

    const [currentDate, setCurrentDate] = useState(() => new Date());
    const [selectedDate, setSelectedDate] = useState(() => new Date());
    const [view, setView] = useState("month");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    const [form, setForm] = useState(EMPTY_FORM);
    const [search, setSearch] = useState("");

    // FETCH EVENTS
    const fetchEvents = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/calendar");

            if (response.data.success) {
                setEvents(response.data.data || []);
            } else {
                setError("Unable to load calendar events.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load calendar events."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    // FILTER EVENTS
    const filteredEvents = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return events;

        return events.filter(event =>
            [
                event.title,
                event.description,
                event.category,
                event.location,
                event.priority
            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            )
        );
    }, [events, search]);

    // SELECTED DAY EVENTS
    const selectedEvents = useMemo(() => {
        const key = dateKey(selectedDate);

        return filteredEvents
            .filter(event => {
                const start = getEventDate(event.startDate);
                const end = getEventDate(event.endDate);

                return key >= dateKey(start) && key <= dateKey(end);
            })
            .sort((a, b) =>
                new Date(a.startDate) - new Date(b.startDate)
            );
    }, [filteredEvents, selectedDate]);

    // UPCOMING EVENTS
    const upcomingEvents = useMemo(() => {
        const now = new Date();

        return [...events]
            .filter(event => getEventDate(event.endDate) >= now)
            .sort((a, b) =>
                getEventDate(a.startDate) - getEventDate(b.startDate)
            )
            .slice(0, 5);
    }, [events]);

    // STATISTICS
    const todayEvents = events.filter(event =>
        dateKey(getEventDate(event.startDate)) === dateKey(new Date())
    ).length;

    const upcomingCount = events.filter(event =>
        getEventDate(event.startDate) >= new Date()
    ).length;

    const highPriorityCount = events.filter(event =>
        event.priority === "High" &&
        getEventDate(event.endDate) >= new Date()
    ).length;

    // CALENDAR GRID
    const calendarDays = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const firstDay = new Date(year, month, 1);
        const start = new Date(firstDay);

        start.setDate(firstDay.getDate() - firstDay.getDay());

        return Array.from({ length: 42 }, (_, index) => {
            const date = new Date(start);
            date.setDate(start.getDate() + index);
            return date;
        });
    }, [currentDate]);

    const weekDays = useMemo(() => {
        const start = getWeekStart(currentDate);

        return Array.from({ length: 7 }, (_, index) => {
            const date = new Date(start);
            date.setDate(start.getDate() + index);
            return date;
        });
    }, [currentDate]);

    const daysToDisplay = view === "month"
        ? calendarDays
        : view === "week"
            ? weekDays
            : [selectedDate];

    const heading = view === "day"
        ? formatDate(selectedDate)
        : view === "week"
            ? `${formatDate(weekDays[0])} - ${formatDate(weekDays[6])}`
            : currentDate.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric"
            });

    // CALENDAR NAVIGATION
    const navigateCalendar = (direction) => {
        if (view === "day") {
            const date = new Date(selectedDate);
            date.setDate(date.getDate() + direction);

            setSelectedDate(date);
            setCurrentDate(date);
            return;
        }

        if (view === "week") {
            const date = new Date(currentDate);
            date.setDate(date.getDate() + direction * 7);

            setCurrentDate(date);
            setSelectedDate(date);
            return;
        }

        const date = new Date(currentDate);
        date.setDate(1);
        date.setMonth(date.getMonth() + direction);

        setCurrentDate(date);
    };

    const goToToday = () => {
        const today = new Date();

        setCurrentDate(today);
        setSelectedDate(today);
    };

    // FORM HANDLING
    const updateForm = (field, value) => {
        setForm(previous => ({
            ...previous,
            [field]: value
        }));
    };

    const openCreateModal = (date = selectedDate) => {
        const start = new Date(date);
        start.setHours(9, 0, 0, 0);

        const end = new Date(start);
        end.setHours(10, 0, 0, 0);

        setEditingEvent(null);

        setForm({
            ...EMPTY_FORM,
            startDate: dateKey(start),
            startTime: "09:00",
            endDate: dateKey(end),
            endTime: "10:00"
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const openEditModal = (event) => {
        const start = getFormDate(event.startDate);
        const end = getFormDate(event.endDate);

        setEditingEvent(event);

        setForm({
            title: event.title || "",
            description: event.description || "",
            startDate: start.date,
            startTime: start.time,
            endDate: end.date,
            endTime: end.time,
            category: event.category || "Meeting",
            priority: event.priority || "Medium",
            location: event.location || "",
            allDay: Boolean(event.allDay)
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    // CREATE / UPDATE EVENT
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.title.trim()) {
            setError("Please enter an event title.");
            return;
        }

        if (!form.startDate || !form.endDate) {
            setError("Please select event dates.");
            return;
        }

        const startDate = new Date(
            `${form.startDate}T${form.allDay ? "00:00" : form.startTime}:00`
        );

        const endDate = new Date(
            `${form.endDate}T${form.allDay ? "23:59" : form.endTime}:00`
        );

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime())
        ) {
            setError("Please provide valid dates and times.");
            return;
        }

        if (endDate < startDate) {
            setError("End date and time must be after the start date and time.");
            return;
        }

        const payload = {
            title: form.title.trim(),
            description: form.description,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            category: form.category,
            priority: form.priority,
            location: form.location,
            allDay: form.allDay
        };

        try {
            setSaving(true);

            if (editingEvent) {
                await API.put(
                    `/calendar/${editingEvent._id}`,
                    payload
                );

                setSuccess("Event updated successfully.");
            } else {
                await API.post("/calendar", payload);

                setSuccess("Event created successfully.");
            }

            setShowModal(false);
            setEditingEvent(null);

            await fetchEvents();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save event."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE EVENT
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this event?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await API.delete(`/calendar/${id}`);

            setShowModal(false);
            setEditingEvent(null);

            setSuccess("Event deleted successfully.");

            await fetchEvents();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete event."
            );
        }
    };

    // EVENTS FOR A DATE
    const getEventsForDate = (date) => {
        const key = dateKey(date);

        return filteredEvents.filter(event =>
            key >= dateKey(getEventDate(event.startDate)) &&
            key <= dateKey(getEventDate(event.endDate))
        );
    };

    const getDisplayEventTime = (event) => {
        if (event.allDay) return "All day";

        return formatTime(getEventDate(event.startDate));
    };

    const isToday = (date) => dateKey(date) === dateKey(new Date());

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 lg:flex">

            {/* LEFT SIDEBAR */}
            <aside className="z-20 flex w-full flex-col border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">

                {/* LOGO */}
                <div className="flex items-center gap-3 px-6 py-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-bold text-white shadow-lg shadow-indigo-500/20">
                        W
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">
                            Workspace
                        </h1>
                        <p className="text-xs text-slate-500">
                            Productivity Center
                        </p>
                    </div>
                </div>

                <div className="mx-5 border-t border-slate-100" />

                {/* NAVIGATION */}
                <div className="px-4 py-5">
                    <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Main Menu
                    </p>

                    <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                        {navigationItems.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) =>
                                    `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                                        isActive
                                            ? "bg-indigo-50 text-indigo-700 shadow-sm"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                                    }`
                                }
                            >
                                <span className="flex h-6 w-6 items-center justify-center text-lg">
                                    {item.icon}
                                </span>

                                <span>{item.name}</span>

                                {item.name === "Dashboard" && (
                                    <span className="ml-auto hidden h-2 w-2 rounded-full bg-indigo-600 lg:block" />
                                )}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* SIDEBAR BOTTOM */}
                <div className="mt-auto hidden border-t border-slate-100 p-4 lg:block">

                    <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                            {initials}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                                {userdata?.name || "User"}
                            </p>

                            <p className="truncate text-xs capitalize text-slate-500">
                                {userdata?.role || "user"}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => performLogout(navigate)}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                        <span>↗</span>
                        Logout
                    </button>

                    <p className="mt-4 text-center text-xs text-slate-400">
                        Workspace © {new Date().getFullYear()}
                    </p>
                </div>

                {/* MOBILE LOGOUT */}
                <div className="flex justify-end px-4 pb-3 lg:hidden">
                    <button
                        onClick={() => performLogout(navigate)}
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600"
                    >
                        Logout ↗
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="min-w-0 flex-1">
                <div className="mx-auto max-w-[1600px] p-4 md:p-7">

                    {/* HEADER */}
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

                        <div>
                            <div className="flex items-center gap-2 text-indigo-600 text-sm mb-2 font-semibold">
                                <CalendarDays size={17} />
                                WORKSPACE / CALENDAR
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                Calendar
                            </h1>

                            <p className="text-slate-500 mt-2">
                                Organize your schedule, meetings and deadlines.
                            </p>
                        </div>

                        <button
                            onClick={() => openCreateModal()}
                            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold transition shadow-sm"
                        >
                            <Plus size={19} />
                            Create Event
                        </button>
                    </div>

                    {/* ALERTS */}
                    {error && !showModal && (
                        <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
                            <AlertCircle size={18} />
                            {error}

                            <button
                                onClick={() => setError("")}
                                className="ml-auto"
                                aria-label="Close error"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
                            {success}
                        </div>
                    )}

                    {/* STATISTICS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">

                        <StatCard
                            title="Total Events"
                            value={events.length}
                            icon={<CalendarDays />}
                            color="blue"
                        />

                        <StatCard
                            title="Today's Events"
                            value={todayEvents}
                            icon={<CalendarCheck />}
                            color="emerald"
                        />

                        <StatCard
                            title="Upcoming Events"
                            value={upcomingCount}
                            icon={<CalendarClock />}
                            color="purple"
                        />

                        <StatCard
                            title="High Priority"
                            value={highPriorityCount}
                            icon={<AlertCircle />}
                            color="red"
                        />
                    </div>

                    {/* MAIN CALENDAR CONTENT */}
                    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-6">

                        {/* CALENDAR */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-6 shadow-sm">

                            {/* TOOLBAR */}
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

                                <div className="flex items-center gap-3 flex-wrap">
                                    <h2 className="text-xl font-bold text-slate-900">
                                        {heading}
                                    </h2>

                                    <button
                                        onClick={() => navigateCalendar(-1)}
                                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                                        aria-label="Previous"
                                    >
                                        <ChevronLeft size={19} />
                                    </button>

                                    <button
                                        onClick={() => navigateCalendar(1)}
                                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                                        aria-label="Next"
                                    >
                                        <ChevronRight size={19} />
                                    </button>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">

                                    <button
                                        onClick={goToToday}
                                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 hover:text-indigo-700 text-sm font-medium"
                                    >
                                        Today
                                    </button>

                                    <div className="flex bg-slate-100 rounded-lg p-1">
                                        {["month", "week", "day"].map(item => (
                                            <button
                                                key={item}
                                                onClick={() => setView(item)}
                                                className={`px-3 py-2 rounded-md text-sm capitalize transition ${
                                                    view === item
                                                        ? "bg-indigo-600 text-white shadow-sm"
                                                        : "text-slate-600 hover:text-indigo-700"
                                                }`}
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* SEARCH */}
                            <div className="relative mb-5">
                                <Search
                                    className="absolute left-3 top-3 text-slate-400"
                                    size={18}
                                />

                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Search events..."
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-slate-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            {/* WEEKDAY HEADERS */}
                            {view !== "day" && (
                                <div className="grid grid-cols-7 border-b border-slate-200 mb-2">
                                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                                        <div
                                            key={day}
                                            className="text-center text-xs md:text-sm text-slate-500 py-3 font-medium"
                                        >
                                            {day}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* CALENDAR GRID */}
                            {loading ? (
                                <div className="py-20 flex flex-col items-center text-slate-500">
                                    <Loader2 className="animate-spin mb-3 text-indigo-600" size={30} />
                                    Loading calendar...
                                </div>
                            ) : (
                                <div className={`grid ${
                                    view === "day" ? "grid-cols-1" : "grid-cols-7"
                                } gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden`}>

                                    {daysToDisplay.map(date => {
                                        const dayEvents = getEventsForDate(date);

                                        const currentMonth =
                                            date.getMonth() === currentDate.getMonth();

                                        return (
                                            <div
                                                key={dateKey(date)}
                                                onClick={() => setSelectedDate(date)}
                                                className={`bg-white min-h-[125px] md:min-h-[145px] p-2 md:p-3 cursor-pointer hover:bg-indigo-50 transition ${
                                                    view === "day" ? "min-h-[220px]" : ""
                                                } ${
                                                    view === "month" && !currentMonth
                                                        ? "opacity-40"
                                                        : ""
                                                } ${
                                                    dateKey(selectedDate) === dateKey(date)
                                                        ? "ring-2 ring-inset ring-indigo-400"
                                                        : ""
                                                }`}
                                            >

                                                <div className="flex items-center justify-between mb-2">
                                                    <span className={`text-sm w-7 h-7 flex items-center justify-center rounded-full ${
                                                        isToday(date)
                                                            ? "bg-indigo-600 text-white font-bold"
                                                            : "text-slate-700"
                                                    }`}>
                                                        {date.getDate()}
                                                    </span>

                                                    {view === "day" && (
                                                        <button
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                openCreateModal(date);
                                                            }}
                                                            className="text-indigo-600 hover:text-indigo-800"
                                                            aria-label="Add event"
                                                        >
                                                            <Plus size={19} />
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="space-y-1">
                                                    {dayEvents.slice(
                                                        0,
                                                        view === "day" ? 20 : 3
                                                    ).map(event => (
                                                        <button
                                                            key={event._id}
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                openEditModal(event);
                                                            }}
                                                            className={`w-full text-left text-[10px] md:text-xs px-2 py-1.5 rounded-md border truncate ${
                                                                CATEGORY_STYLES[event.category] ||
                                                                CATEGORY_STYLES.Other
                                                            }`}
                                                            title={event.title}
                                                        >
                                                            {getDisplayEventTime(event)}{" "}
                                                            {event.title}
                                                        </button>
                                                    ))}

                                                    {dayEvents.length > 3 && view === "month" && (
                                                        <p className="text-[10px] text-slate-500 px-1">
                                                            +{dayEvents.length - 3} more
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* CATEGORY LEGEND */}
                            <div className="flex flex-wrap gap-4 mt-5 text-xs text-slate-500">
                                {CATEGORIES.map(category => (
                                    <div key={category} className="flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full ${
                                            category === "Meeting" ? "bg-blue-500" :
                                            category === "Deadline" ? "bg-red-500" :
                                            category === "Personal" ? "bg-purple-500" :
                                            "bg-emerald-500"
                                        }`} />
                                        {category}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* RIGHT SIDEBAR */}
                        <div className="space-y-6">

                            {/* SELECTED DAY */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">

                                <div className="flex items-center justify-between mb-5">
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-900">
                                            Selected Day
                                        </h3>

                                        <p className="text-sm text-slate-500 mt-1">
                                            {formatDate(selectedDate)}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => openCreateModal(selectedDate)}
                                        className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
                                        aria-label="Create event"
                                    >
                                        <Plus size={18} />
                                    </button>
                                </div>

                                {selectedEvents.length === 0 ? (
                                    <div className="text-center py-8 text-slate-500">
                                        <CalendarDays size={32} className="mx-auto mb-3 opacity-50" />

                                        <p className="text-sm">
                                            No events scheduled.
                                        </p>

                                        <button
                                            onClick={() => openCreateModal(selectedDate)}
                                            className="text-indigo-600 hover:text-indigo-800 text-sm mt-3 font-medium"
                                        >
                                            Add your first event
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {selectedEvents.map(event => (
                                            <EventCard
                                                key={event._id}
                                                event={event}
                                                onEdit={() => openEditModal(event)}
                                                onDelete={() => handleDelete(event._id)}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* UPCOMING EVENTS */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">

                                <div className="flex items-center justify-between mb-5">
                                    <h3 className="font-bold text-lg text-slate-900">
                                        Upcoming Events
                                    </h3>

                                    <CalendarClock className="text-indigo-600" size={20} />
                                </div>

                                {upcomingEvents.length === 0 ? (
                                    <p className="text-sm text-slate-500 text-center py-5">
                                        No upcoming events.
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {upcomingEvents.map(event => (
                                            <button
                                                key={event._id}
                                                onClick={() => {
                                                    const date = getEventDate(event.startDate);

                                                    setSelectedDate(date);
                                                    setCurrentDate(date);
                                                    setView("day");
                                                }}
                                                className="w-full text-left border-l-2 border-indigo-400 pl-3 hover:border-indigo-700 transition"
                                            >
                                                <p className="font-medium text-sm text-slate-800 truncate">
                                                    {event.title}
                                                </p>

                                                <p className="text-xs text-slate-500 mt-1">
                                                    {formatDate(getEventDate(event.startDate))}
                                                </p>

                                                <p className="text-xs text-slate-500 mt-1">
                                                    {getDisplayEventTime(event)}
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* REFRESH */}
                            <button
                                onClick={fetchEvents}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 border border-slate-200 bg-white rounded-xl p-3 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition disabled:opacity-50"
                            >
                                <RefreshCw size={16} />
                                Refresh Calendar
                            </button>
                        </div>
                    </div>

                    {/* CREATE / EDIT MODAL */}
                    {showModal && (
                        <div
                            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
                            onClick={() => !saving && setShowModal(false)}
                        >
                            <div
                                className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 my-auto shadow-2xl"
                                onClick={e => e.stopPropagation()}
                            >

                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900">
                                            {editingEvent ? "Edit Event" : "Create Event"}
                                        </h2>

                                        <p className="text-sm text-slate-500 mt-1">
                                            Add details to your calendar schedule.
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setShowModal(false)}
                                        disabled={saving}
                                        className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                                        aria-label="Close modal"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                {error && (
                                    <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-4">

                                    <div>
                                        <label className="text-sm font-medium text-slate-700 block mb-2">
                                            Event title *
                                        </label>

                                        <input
                                            required
                                            maxLength={100}
                                            value={form.title}
                                            onChange={e => updateForm("title", e.target.value)}
                                            placeholder="Enter event title"
                                            className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-slate-700 block mb-2">
                                            Description
                                        </label>

                                        <textarea
                                            rows={3}
                                            maxLength={1000}
                                            value={form.description}
                                            onChange={e => updateForm("description", e.target.value)}
                                            placeholder="Describe your event..."
                                            className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none"
                                        />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            id="allDay"
                                            type="checkbox"
                                            checked={form.allDay}
                                            onChange={e => updateForm("allDay", e.target.checked)}
                                            className="accent-indigo-600"
                                        />

                                        <label htmlFor="allDay" className="text-sm text-slate-700">
                                            All-day event
                                        </label>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                        <div>
                                            <label className="text-sm font-medium text-slate-700 block mb-2">
                                                Start date *
                                            </label>

                                            <input
                                                required
                                                type="date"
                                                value={form.startDate}
                                                onChange={e => updateForm("startDate", e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-3 outline-none focus:border-indigo-400"
                                            />
                                        </div>

                                        {!form.allDay && (
                                            <div>
                                                <label className="text-sm font-medium text-slate-700 block mb-2">
                                                    Start time *
                                                </label>

                                                <input
                                                    required
                                                    type="time"
                                                    value={form.startTime}
                                                    onChange={e => updateForm("startTime", e.target.value)}
                                                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-3 outline-none focus:border-indigo-400"
                                                />
                                            </div>
                                        )}

                                        <div>
                                            <label className="text-sm font-medium text-slate-700 block mb-2">
                                                End date *
                                            </label>

                                            <input
                                                required
                                                type="date"
                                                min={form.startDate}
                                                value={form.endDate}
                                                onChange={e => updateForm("endDate", e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-3 outline-none focus:border-indigo-400"
                                            />
                                        </div>

                                        {!form.allDay && (
                                            <div>
                                                <label className="text-sm font-medium text-slate-700 block mb-2">
                                                    End time *
                                                </label>

                                                <input
                                                    required
                                                    type="time"
                                                    value={form.endTime}
                                                    onChange={e => updateForm("endTime", e.target.value)}
                                                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-3 outline-none focus:border-indigo-400"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                        <div>
                                            <label className="text-sm font-medium text-slate-700 block mb-2">
                                                Category
                                            </label>

                                            <select
                                                value={form.category}
                                                onChange={e => updateForm("category", e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-400"
                                            >
                                                {CATEGORIES.map(category => (
                                                    <option key={category} value={category}>
                                                        {category}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium text-slate-700 block mb-2">
                                                Priority
                                            </label>

                                            <select
                                                value={form.priority}
                                                onChange={e => updateForm("priority", e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-400"
                                            >
                                                {PRIORITIES.map(priority => (
                                                    <option key={priority} value={priority}>
                                                        {priority}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-slate-700 block mb-2">
                                            Location
                                        </label>

                                        <input
                                            value={form.location}
                                            onChange={e => updateForm("location", e.target.value)}
                                            placeholder="Meeting location or online link"
                                            maxLength={200}
                                            className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-slate-200">

                                        {editingEvent && (
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(editingEvent._id)}
                                                disabled={saving}
                                                className="px-4 py-3 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 font-medium disabled:opacity-50"
                                            >
                                                Delete Event
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => setShowModal(false)}
                                            disabled={saving}
                                            className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-60 flex items-center justify-center gap-2"
                                        >
                                            {saving && (
                                                <Loader2 size={17} className="animate-spin" />
                                            )}

                                            {editingEvent ? "Save Changes" : "Create Event"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* FOOTER */}
                    <footer className="border-t border-slate-200 pt-6 mt-8 text-center">
                        <p className="text-xs text-slate-400">
                            © {new Date().getFullYear()} Workspace. All rights reserved.
                        </p>
                    </footer>

                </div>
            </main>
        </div>
    );
}

// STATISTICS CARD
function StatCard({ title, value, icon, color }) {
    const colors = {
        blue: "bg-indigo-50 text-indigo-600",
        emerald: "bg-emerald-50 text-emerald-600",
        purple: "bg-purple-50 text-purple-600",
        red: "bg-red-50 text-red-600"
    };

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-slate-500">{title}</p>
                    <h3 className="text-3xl font-bold mt-3 text-slate-900">
                        {value}
                    </h3>
                </div>

                <div className={`p-3 rounded-xl ${colors[color]}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

// EVENT CARD
function EventCard({ event, onEdit, onDelete }) {
    return (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">

            <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                    <span className={`inline-block text-[10px] px-2 py-1 rounded-md border ${
                        CATEGORY_STYLES[event.category] ||
                        CATEGORY_STYLES.Other
                    }`}>
                        {event.category}
                    </span>

                    <h4 className="font-semibold text-sm mt-2 text-slate-900 break-words">
                        {event.title}
                    </h4>
                </div>

                <div className="flex gap-1 shrink-0">
                    <button
                        onClick={onEdit}
                        className="p-2 text-slate-500 hover:text-indigo-600"
                        aria-label="Edit event"
                    >
                        <Pencil size={15} />
                    </button>

                    <button
                        onClick={onDelete}
                        className="p-2 text-slate-500 hover:text-red-600"
                        aria-label="Delete event"
                    >
                        <Trash2 size={15} />
                    </button>
                </div>
            </div>

            <div className="mt-3 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                    <Clock size={14} />
                    {event.allDay
                        ? "All day"
                        : formatTime(getEventDate(event.startDate))}
                </div>

                {event.location && (
                    <div className="flex items-center gap-2">
                        <MapPin size={14} />
                        <span className="truncate">{event.location}</span>
                    </div>
                )}

                <div className={`font-medium ${
                    PRIORITY_STYLES[event.priority] ||
                    PRIORITY_STYLES.Medium
                }`}>
                    {event.priority} Priority
                </div>
            </div>
        </div>
    );
}

export default Calendar;

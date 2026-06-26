import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import API from '../services/api';
import Loading from '../components/Loading';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiClock, FiAlertCircle } from 'react-icons/fi';

const CalendarPage = () => {
  const { showToast } = useToast();
  
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Details popover
  const [selectedDayTasks, setSelectedDayTasks] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await API.get('/tasks', { params: { archived: false } });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load calendar events.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handlePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    setSelectedDay(null);
  };

  // Days in month calculation
  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    
    // Fill blank cells from previous month
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }

    // Fill days of the current month
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getTasksForDate = (date) => {
    if (!date) return [];
    return tasks.filter((t) => {
      if (!t.deadline) return false;
      const tDate = new Date(t.deadline);
      return (
        tDate.getDate() === date.getDate() &&
        tDate.getMonth() === date.getMonth() &&
        tDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const handleDayClick = (day, dayTasks) => {
    if (dayTasks.length > 0) {
      setSelectedDay(day);
      setSelectedDayTasks(dayTasks);
    } else {
      setSelectedDay(null);
    }
  };

  const getPriorityDotColor = (prio) => {
    if (prio === 'Critical' || prio === 'High') return 'bg-red-500';
    if (prio === 'Medium') return 'bg-blue-500';
    return 'bg-slate-400';
  };

  if (loading) {
    return <Loading fullPage />;
  }

  const calendarDays = getDaysInMonth();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FiCalendar className="text-blue-500" />
            Calendar Roadmap
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Map project deliverables and task deadlines onto a monthly calendar schedule.
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-1.5 rounded-xl shadow-sm">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
          >
            <FiChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 min-w-[120px] text-center">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
          >
            <FiChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-3 glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
            {daysOfWeek.map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((day, idx) => {
              const dayTasks = getTasksForDate(day);
              const isToday =
                day &&
                day.getDate() === new Date().getDate() &&
                day.getMonth() === new Date().getMonth() &&
                day.getFullYear() === new Date().getFullYear();

              return (
                <div
                  key={idx}
                  onClick={() => day && handleDayClick(day, dayTasks)}
                  className={`min-h-[90px] p-2 rounded-2xl border transition-all flex flex-col justify-between ${
                    !day
                      ? 'bg-transparent border-transparent pointer-events-none'
                      : 'bg-white/50 dark:bg-slate-900/40 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/40'
                  } ${
                    isToday
                      ? 'border-blue-500 bg-blue-500/5 dark:border-blue-500 dark:bg-blue-950/20'
                      : 'border-slate-200/50 dark:border-slate-800/40'
                  } ${
                    selectedDay && day && selectedDay.getDate() === day.getDate()
                      ? 'ring-2 ring-blue-500/40'
                      : ''
                  }`}
                >
                  {day ? (
                    <>
                      {/* Date number */}
                      <span className={`text-xs font-bold ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-300'}`}>
                        {day.getDate()}
                      </span>

                      {/* Mini Tasks List */}
                      <div className="space-y-1 mt-2">
                        {dayTasks.slice(0, 2).map((t) => (
                          <div
                            key={t.id}
                            className="px-2 py-0.5 rounded text-[9px] font-bold truncate bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1"
                            title={t.title}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${getPriorityDotColor(t.priority)}`} />
                            {t.title}
                          </div>
                        ))}
                        {dayTasks.length > 2 && (
                          <div className="text-[9px] font-bold text-blue-600 dark:text-blue-400 pl-1">
                            +{dayTasks.length - 2} more
                          </div>
                        )}
                      </div>
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar Day Details Panel */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">
              {selectedDay
                ? `Events: ${selectedDay.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                : 'Selected Date Details'}
            </h3>

            {!selectedDay ? (
              <div className="py-20 text-center text-xs text-slate-400 dark:text-slate-500 italic">
                Select a day with events in the grid to view detailed deadlines.
              </div>
            ) : (
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                {selectedDayTasks.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/10 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-extrabold uppercase bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500">
                        {t.category}
                      </span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                        t.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {t.status}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-800 dark:text-slate-200">{t.title}</h4>
                    
                    <div className="flex gap-4 text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-200/30 dark:border-slate-800/20">
                      <span className="flex items-center gap-1">
                        <FiClock /> {t.estimatedHours || 0}h
                      </span>
                      <span className="flex items-center gap-1">
                        <FiAlertCircle /> {t.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200/50 dark:border-slate-800/40 pt-4 mt-6 text-xs text-slate-400 text-center font-medium leading-relaxed">
            Deadlines automatically sync from the Tasks manager. Click on cells to expand details.
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import API from '../services/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { jsPDF } from 'jspdf';
import {
  FiBarChart2,
  FiDownload,
  FiFileText,
  FiClock,
  FiPercent,
  FiTrendingUp,
  FiCheckCircle
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie
} from 'recharts';

const Reports = () => {
  const { showToast } = useToast();

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await API.get('/reports');
      setReportData(res.data);
      setError(false);
    } catch (err) {
      console.error(err);
      setError(true);
      showToast('Failed to gather report statistics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // PDF Export using jsPDF
  const exportPDF = () => {
    if (!reportData) return;
    try {
      const doc = new jsPDF();
      const { projectSummaries, taskSummaries, aggregation } = reportData;

      // Title
      doc.setFontSize(20);
      doc.setTextColor(37, 99, 235); // Blue
      doc.text('ProjectNest - Executive Work Summary', 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 26);
      doc.text('--------------------------------------------------------------------------------------------------', 14, 30);

      // Aggregations
      doc.setFontSize(12);
      doc.setTextColor(30, 41, 59);
      doc.text('1. OVERALL WORKSPACE METRICS', 14, 38);
      
      doc.setFontSize(10);
      doc.text(`- Total Projects Managed: ${aggregation.totalProjects}`, 20, 46);
      doc.text(`- Total Tasks Created: ${aggregation.totalTasks}`, 20, 52);
      doc.text(`- Completed Tasks: ${aggregation.completedTasks}`, 20, 58);
      doc.text(`- Task Completion Rate: ${aggregation.completionRate}%`, 20, 64);
      doc.text(`- Total Allocated Project Hours: ${aggregation.totalHours} hrs`, 20, 70);

      // Project Table Heading
      doc.setFontSize(12);
      doc.text('2. PROJECT BREAKDOWN SUMMARY', 14, 82);
      
      let y = 90;
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('Project Name', 16, y);
      doc.text('Category', 70, y);
      doc.text('Status', 110, y);
      doc.text('Progress', 150, y);
      doc.text('Est. Hours', 180, y);
      
      doc.text('------------------------------------------------------------------------------------------------------------------------', 14, y + 3);
      y += 8;

      doc.setTextColor(30, 41, 59);
      projectSummaries.forEach((p) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        doc.text(p.name.substring(0, 25), 16, y);
        doc.text(p.category, 70, y);
        doc.text(p.status, 110, y);
        doc.text(`${p.progress}%`, 150, y);
        doc.text(`${p.estimatedHours || 0}h`, 180, y);
        y += 7;
      });

      // Save PDF
      doc.save(`ProjectNest_Executive_Report_${Date.now()}.pdf`);
      showToast('Executive Report PDF downloaded!', 'success');
    } catch (err) {
      console.error(err);
      showToast('PDF compilation failed.', 'error');
    }
  };

  // CSV Export for Tasks list
  const exportCSV = () => {
    if (!reportData) return;
    try {
      const { taskSummaries } = reportData;
      
      const headers = ['Task ID', 'Title', 'Parent Project', 'Category', 'Status', 'Priority', 'Deadline', 'Est Hours', 'Assigned To'];
      const rows = taskSummaries.map((t) => [
        t.id,
        `"${t.title.replace(/"/g, '""')}"`,
        `"${t.project.replace(/"/g, '""')}"`,
        t.category,
        t.status,
        t.priority,
        t.deadline ? new Date(t.deadline).toLocaleDateString() : 'N/A',
        t.estimatedHours || 0,
        t.assignedUser || 'Unassigned'
      ]);

      const csvContent =
        'data:text/csv;charset=utf-8,' +
        [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `ProjectNest_TaskLog_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      showToast('Task logs CSV downloaded!', 'success');
    } catch (err) {
      console.error(err);
      showToast('CSV compilation failed.', 'error');
    }
  };

  if (loading) {
    return <Loading fullPage />;
  }

  if (error) {
    return <EmptyState type="error" onAction={fetchReports} actionText="Retry Connection" />;
  }

  const { projectSummaries, aggregation } = reportData;

  // Chart configuration: progress bar chart
  const progressChartData = projectSummaries
    .map((p) => ({
      name: p.name.length > 15 ? `${p.name.slice(0, 15)}...` : p.name,
      progress: p.progress
    }))
    .slice(0, 6);

  // Chart configuration: categories pie chart
  const categoryCount = {};
  projectSummaries.forEach((p) => {
    categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
  });
  
  const pieColors = ['#2563eb', '#3b82f6', '#60a5fa', '#86efac', '#f59e0b', '#ef4444', '#a855f7'];
  const categoryPieData = Object.keys(categoryCount).map((cat, idx) => ({
    name: cat,
    value: categoryCount[cat],
    color: pieColors[idx % pieColors.length]
  }));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FiBarChart2 className="text-blue-500" />
            Report Analytics
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Export structured metrics into PDF formats or CSV data files.
          </p>
        </div>
        
        {/* Export Buttons */}
        <div className="flex gap-2">
          <button
            onClick={exportPDF}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 flex items-center gap-1.5 active:scale-95 transition-all duration-150"
          >
            <FiDownload /> PDF Executive Report
          </button>
          <button
            onClick={exportCSV}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase hover:bg-slate-50 flex items-center gap-1.5 active:scale-95 transition-all duration-150"
          >
            <FiFileText /> Export Tasks CSV
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
            <FiBarChart2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Projects</span>
            <span className="text-lg font-black text-slate-800 dark:text-slate-100">{aggregation.totalProjects}</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0">
            <FiTrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Tasks</span>
            <span className="text-lg font-black text-slate-800 dark:text-slate-100">{aggregation.totalTasks}</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
            <FiCheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Completion Rate</span>
            <span className="text-lg font-black text-slate-800 dark:text-slate-100">{aggregation.completionRate}%</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
            <FiClock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Estimated Hours</span>
            <span className="text-lg font-black text-slate-800 dark:text-slate-100">{aggregation.totalHours}h</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project progress bar chart */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">Project Progress Breakdown (%)</h2>
          <div className="h-64 w-full text-xs">
            {progressChartData.length === 0 ? (
              <div className="py-20 text-center text-slate-400 italic">No projects to plot</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.05)'
                    }}
                  />
                  <Bar dataKey="progress" fill="#2563eb" radius={[4, 4, 0, 0]}>
                    {progressChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.progress === 100 ? '#10b981' : '#2563eb'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Categories Pie Chart */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">Projects by Category</h2>
          <div className="h-64 w-full flex items-center justify-center">
            {categoryPieData.length === 0 ? (
              <div className="text-slate-400 italic">No project categories to map</div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-6 w-full h-full">
                <div className="h-full w-1/2 text-xs flex-grow">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Custom Legend */}
                <div className="flex flex-col gap-2 w-1/2 flex-shrink-0 text-xs">
                  {categoryPieData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-2 font-semibold">
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                      <span className="text-slate-600 dark:text-slate-400 truncate">{entry.name}</span>
                      <span className="text-slate-400 ml-auto font-black">({entry.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllFeedback, exportFeedbackCSV } from "@/lib/feedback";
import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";

// --- Mock Data for the Chart ---
interface TrendData {
  month: string;
  registrations: number;
}

const trendData: TrendData[] = [
  { month: "Jan", registrations: 120 },
  { month: "Feb", registrations: 140 },
  { month: "Mar", registrations: 180 },
  { month: "Apr", registrations: 165 },
  { month: "May", registrations: 230 },
  { month: "Jun", registrations: 250 },
];

const AdminAnalytics = () => {
  const [searchParams] = useSearchParams();
  const selectedEventId = searchParams.get("eventId");
  const feedback = getAllFeedback();
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});
  const totalFeedback = feedback.length;
  const avgRating = totalFeedback > 0 ? (feedback.reduce((s, f) => s + f.rating, 0) / totalFeedback).toFixed(2) : "—";
  // Find the maximum registration value to normalize data for charting
  const maxRegistrations = Math.max(...trendData.map(d => d.registrations));
  const minRegistrations = Math.min(...trendData.map(d => d.registrations));
  
  // Chart dimensions
  const CHART_HEIGHT = 160;
  const CHART_WIDTH = 550; // Arbitrary width for SVG viewBox
  const X_STEP = CHART_WIDTH / (trendData.length - 1);

  // Function to normalize the registration value to a chart coordinate (y-axis)
  const normalizeY = (value: number) => {
    // Prevent division by zero if all values are the same
    const range = maxRegistrations - minRegistrations > 0 
      ? maxRegistrations - minRegistrations 
      : maxRegistrations; 

    // Calculate Y position, inverting the coordinate system (higher value = lower Y on screen)
    return CHART_HEIGHT - ((value - minRegistrations) / range) * CHART_HEIGHT;
  };

  // Generate the SVG path data for the line chart
  const pathData = trendData.map((data, index) => {
    const x = index * X_STEP;
    const y = normalizeY(data.registrations);
    return `${index === 0 ? 'M' : 'L'} ${x},${y}`;
  }).join(' ');

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">
          Registration Trend (Past 6 Months)
        </h2>
        <a 
          href="/full-analytics" 
          className="flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800 transition duration-150"
        >
        </a>
      </div>

      {/* Per-event ratings table */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-3">Per-event ratings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm table-auto">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="pb-2">Event ID</th>
                <th className="pb-2">Avg Rating</th>
                <th className="pb-2"># Feedback</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const grouped: Record<string, { sum: number; count: number }> = {};
                feedback.forEach((f) => {
                  if (!grouped[f.eventId]) grouped[f.eventId] = { sum: 0, count: 0 };
                  grouped[f.eventId].sum += f.rating;
                  grouped[f.eventId].count += 1;
                });
                const rows = Object.keys(grouped).map((eventId) => ({
                  eventId,
                  avg: grouped[eventId].sum / grouped[eventId].count,
                  count: grouped[eventId].count,
                })).sort((a, b) => b.avg - a.avg);

                if (rows.length === 0) {
                  return (
                    <tr>
                      <td colSpan={3} className="py-4 text-muted-foreground">No feedback recorded yet.</td>
                    </tr>
                  );
                }

                return rows.map((r) => {
                  const isSelected = selectedEventId && selectedEventId === r.eventId;
                  return (
                    <tr
                      key={r.eventId}
                      ref={(el) => (rowRefs.current[r.eventId] = el)}
                      className={`border-t ${isSelected ? "bg-indigo-50 border-l-4 border-indigo-400" : ""}`}>
                      <td className="py-3 font-medium">{r.eventId}</td>
                      <td className="py-3">{r.avg.toFixed(2)}</td>
                      <td className="py-3">{r.count}</td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </div>

      {/* If an eventId is present, show a small summary and scroll to the row */}
      {selectedEventId && (() => {
        // compute stats for selected event
        const items = feedback.filter((f) => f.eventId === selectedEventId);
        if (items.length === 0) return null;
        const avg = (items.reduce((s, f) => s + f.rating, 0) / items.length).toFixed(2);
        useEffect(() => {
          const el = rowRefs.current[selectedEventId];
          if (el && typeof el.scrollIntoView === "function") {
            setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
          }
        }, [selectedEventId]);

        return (
          <div className="mt-4 p-4 rounded border bg-indigo-50">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Selected event</div>
                <div className="font-semibold">{selectedEventId}</div>
                <div className="text-sm text-muted-foreground">Avg rating: {avg} ({items.length} feedback)</div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Feedback summary */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-xl border">
          <div className="text-sm text-muted-foreground">Total feedback</div>
          <div className="text-2xl font-bold">{totalFeedback}</div>
        </div>
        <div className="p-4 bg-white rounded-xl border">
          <div className="text-sm text-muted-foreground">Average rating</div>
          <div className="text-2xl font-bold">{avgRating}</div>
        </div>
        <div className="p-4 bg-white rounded-xl border flex items-center justify-between">
          <div>
            <div className="text-sm text-muted-foreground">Export feedback</div>
            <div className="text-sm text-muted-foreground">CSV of ratings & comments</div>
          </div>
          <div>
            <Button onClick={() => {
              const { url, filename } = exportFeedbackCSV();
              const a = document.createElement('a');
              a.href = url;
              a.download = filename;
              document.body.appendChild(a);
              a.click();
              a.remove();
            }}>Export</Button>
          </div>
        </div>
      </div>

      {/* Line Chart Visualization */}
      <div className="relative w-full overflow-x-auto pb-4">
        <div className="min-w-[600px] h-[200px] flex flex-col justify-between">
          
          {/* Y-Axis Labels (Simple top/bottom labels) */}
          <div className="flex justify-between text-xs text-gray-500/80 absolute w-full pr-10">
            <span>{maxRegistrations}</span>
            <span>Registrations</span>
            <span></span>
          </div>
          <div className="flex justify-between text-xs text-gray-500/80 absolute w-full bottom-8 pr-10">
            <span>{minRegistrations}</span>
            <span></span>
            <span></span>
          </div>
          
          {/* SVG Chart Area */}
          <div className="mt-4">
            <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="w-full h-40">
              {/* Grid Lines (Simple horizontal lines) */}
              <line x1="0" y1="0" x2={CHART_WIDTH} y2="0" stroke="#E5E7EB" strokeWidth="1" />
              <line x1="0" y1={CHART_HEIGHT / 2} x2={CHART_WIDTH} y2={CHART_HEIGHT / 2} stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1={CHART_HEIGHT} x2={CHART_WIDTH} y2={CHART_HEIGHT} stroke="#E5E7EB" strokeWidth="1" />

              {/* Trend Line Path */}
              <path
                d={pathData}
                fill="none"
                stroke="#4F46E5" // indigo-600
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data Points */}
              {trendData.map((data, index) => (
                <circle
                  key={index}
                  cx={index * X_STEP}
                  cy={normalizeY(data.registrations)}
                  r="5"
                  fill="#4F46E5"
                  stroke="#fff"
                  strokeWidth="2"
                  // FIX: Removed invalid 'title' attribute and replaced with nested SVG <title> tag
                >
                  <title>{`${data.month}: ${data.registrations}`}</title>
                </circle>
              ))}
            </svg>
          </div>

          {/* X-Axis Labels (Months) */}
          <div className="flex justify-between mt-2 text-sm font-medium text-gray-500 min-w-[600px] absolute bottom-0 w-full">
            {trendData.map(data => (
              <span key={data.month} className="text-center flex-1">{data.month}</span>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;

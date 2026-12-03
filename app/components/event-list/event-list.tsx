"use client";

import { useState } from "react";
import { format, isToday } from "date-fns";
import { Trash2 } from "lucide-react";
import type { CalendarEvent } from "../../types/calendar";
import styles from "./event-list.module.css";

type Props = {
  selectedDate: Date | undefined;
  events: CalendarEvent[];
  isLoading: boolean;
  onDeleteEvent: (id: string) => void;
  onAddEvent: () => void;
  onEventClick: (event: CalendarEvent) => void;
  activeRoomName?: string;
};

export function EventList({
  selectedDate,
  events,
  isLoading,
  onDeleteEvent,
  onEventClick,
}: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [prevDate, setPrevDate] = useState(selectedDate);
  const [removingId, setRemovingId] = useState<string | null>(null);

  if (prevDate !== selectedDate) {
    setPrevDate(selectedDate);
    setIsExpanded(false);
  }

  const handleDelete = (id: string) => {
    setRemovingId(id);
    setTimeout(() => { onDeleteEvent(id); setRemovingId(null); }, 280);
  };

  const getMetaClass = (type: string) => {
    const t = type.toLowerCase();
    if (t === "exam") return styles.metaExam;
    if (t === "quiz") return styles.metaQuiz;
    if (t === "study") return styles.metaStudy;
    return styles.metaGeneral;
  };

  const formattedDate = selectedDate ? format(selectedDate, "MMM d") : "";
  const displayDate = selectedDate && isToday(selectedDate) ? `Today, ${formattedDate}` : formattedDate;

  const visibleEvents = isExpanded ? events : events.slice(0, 3);

  return (
    <>
      <div className={styles.panelHead}>
        <h2>Agenda</h2>
        {selectedDate && <span className={styles.dateArrow}>{displayDate} →</span>}
      </div>

      <div className={styles.agendaList} aria-busy={isLoading}>
        {isLoading ? (
          <div className={styles.emptyState}>Loading agenda...</div>
        ) : events.length === 0 ? (
          <div className={styles.emptyState}>No events for {displayDate || "this date"}.</div>
        ) : (
          <>
            {visibleEvents.map(ev => {
              const timeFormatted = ev.event_time.slice(0, 5); // "HH:MM"
              return (
                <div 
                  key={ev.id} 
                  className={`${styles.agendaRow} ${removingId === ev.id ? styles.removing : ""}`}
                >
                  <div className={styles.agendaTime}>{timeFormatted}</div>
                  <div className={styles.agendaBody}>
                    <button type="button" className={styles.title} onClick={() => onEventClick(ev)}>
                      {ev.title}
                    </button>
                    <div className={`${styles.meta} ${getMetaClass(ev.event_type)}`}>
                      {ev.event_type}
                    </div>
                  </div>
                  <button 
                    className={styles.deleteBtn} 
                    onClick={() => handleDelete(ev.id)}
                    title="Delete event"
                    aria-label="Delete event"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
            {events.length > 3 && (
              <button
                className={styles.viewMoreBtn}
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? "View less" : (
                  <span className={styles.viewMoreContent}>
                    <span className={styles.dots}>
                      <span className={styles.dot}></span>
                      <span className={styles.dot}></span>
                      <span className={styles.dot}></span>
                    </span>
                    View {events.length - 3} more
                  </span>
                )}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}

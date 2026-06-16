import React, { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import doelcheckLogo from "../input/Doelcheck logo.png";
import { wigGoals } from "./wigGoals";
import "./styles.css";

const storageKey = "doelcheck-data-tracker-v1";

const statuses = [
  { id: "ziek", label: "Ziek", short: "Z", score: "" },
  { id: "nogNiet", label: "Nog niet behaald", short: "N", score: 1 },
  { id: "naarBehoren", label: "Behaald", short: "B", score: 2 },
  { id: "heelGoed", label: "Uitdaging", short: "U", score: 3 },
];

const masteredStatuses = new Set(["naarBehoren", "heelGoed"]);
const enrichmentStatuses = new Set(["heelGoed"]);
const starterPupils = Array.from({ length: 28 }, (_, index) => `7-${String(index + 1).padStart(2, "0")}`);
const groups = [...new Set(wigGoals.map((goal) => goal.group))].sort((a, b) => a - b);
const tabs = [
  { id: "check", label: "Lescheck" },
  { id: "analysis", label: "Analyse" },
  { id: "manage", label: "Beheer" },
];

function lessonNumber(goal) {
  return Number(String(goal?.lesson || "").match(/\d+/)?.[0] || 0);
}

function compareGoals(a, b) {
  return a.block - b.block || lessonNumber(a) - lessonNumber(b) || String(a.id).localeCompare(String(b.id));
}

function goalOrder(goal) {
  return (goal?.block || 0) * 100 + lessonNumber(goal);
}

function blocksForGroup(group) {
  return [...new Set(wigGoals.filter((goal) => goal.group === Number(group)).map((goal) => goal.block))].sort(
    (a, b) => a - b,
  );
}

function goalsForBlock(group, block) {
  return wigGoals
    .filter((goal) => goal.group === Number(group) && goal.block === Number(block))
    .sort(compareGoals);
}

function firstGoalFor(group, block) {
  return goalsForBlock(group, block)[0] || wigGoals.find((goal) => goal.group === Number(group)) || wigGoals[0];
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function createDefaultState() {
  const selectedGroup = 7;
  const selectedBlock = 1;
  const selectedGoal = firstGoalFor(selectedGroup, selectedBlock);

  return {
    checkData: {},
    className: "Groep 7A",
    goalDates: {},
    measurementDate: todayIso(),
    pupilInput: starterPupils.join("\n"),
    selectedBlock,
    selectedGoalId: selectedGoal?.id || "",
    selectedGroup,
    updatedAt: null,
  };
}

function loadState() {
  const fallback = createDefaultState();

  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey));
    if (!stored || typeof stored !== "object") {
      return fallback;
    }

    return {
      ...fallback,
      ...stored,
      checkData: stored.checkData || {},
      goalDates: stored.goalDates || {},
      pupilInput: stored.pupilInput || fallback.pupilInput,
    };
  } catch {
    return fallback;
  }
}

function parsePupils(value) {
  const seen = new Set();
  return value
    .split(/\n|,/)
    .map((pupil) => pupil.trim())
    .filter((pupil) => {
      if (!pupil || seen.has(pupil)) {
        return false;
      }
      seen.add(pupil);
      return true;
    });
}

function percentage(part, total) {
  return total ? Math.round((part / total) * 100) : 0;
}

function statusLabel(status) {
  return statuses.find((item) => item.id === status)?.label || "Niet ingevuld";
}

function formatDateLabel(value) {
  if (!value) {
    return "Geen datum";
  }

  return new Intl.DateTimeFormat("nl-NL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function daysBetween(fromDate, toDate) {
  if (!fromDate || !toDate) {
    return null;
  }

  const from = new Date(`${fromDate}T12:00:00`);
  const to = new Date(`${toDate}T12:00:00`);
  return Math.round((to - from) / 86400000);
}

function dateContextLabel(goalDate, selectedDate) {
  const difference = daysBetween(goalDate, selectedDate);

  if (difference === 1) {
    return "Gisteren";
  }
  if (difference === 0) {
    return "Vandaag";
  }
  if (difference > 1) {
    return `${difference} dagen geleden`;
  }
  return formatDateLabel(goalDate);
}

function csvValue(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map(csvValue).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildGoalInsight({ checkData, goalDates, pupils, selectedDate, selectedGoal }) {
  const currentChecks = checkData[selectedGoal?.id] || {};
  const allGroupGoals = wigGoals.filter((goal) => goal.group === selectedGoal.group).sort(compareGoals);
  const earlierGoals = allGroupGoals
    .filter((goal) => goalOrder(goal) < goalOrder(selectedGoal) && goal.domain === selectedGoal.domain)
    .sort(compareGoals);
  const earlierMeasuredGoals = earlierGoals.filter((goal) => Object.values(checkData[goal.id] || {}).some(Boolean));
  const previousGoal = earlierMeasuredGoals[earlierMeasuredGoals.length - 1] || null;
  const previousChecks = previousGoal ? checkData[previousGoal.id] || {} : {};
  const previousDate = previousGoal ? goalDates[previousGoal.id] || selectedDate : null;
  const prerequisiteGoals = earlierGoals.slice(-3).reverse();
  const followUpGoals = allGroupGoals
    .filter((goal) => goalOrder(goal) > goalOrder(selectedGoal) && goal.domain === selectedGoal.domain)
    .slice(0, 4);

  const support = pupils
    .map((pupil) => {
      const previousStatus = previousChecks[pupil];
      const currentStatus = currentChecks[pupil];
      const reasons = [];

      if (currentStatus === "nogNiet") {
        reasons.push("vandaag nog niet behaald");
      }
      if (!currentStatus && previousStatus === "nogNiet") {
        reasons.push("vorige relevante meting nog niet behaald");
      }

      return {
        currentStatus,
        previousStatus,
        pupil,
        reasons,
      };
    })
    .filter((row) => row.reasons.length)
    .sort((a, b) => {
      const score = (row) => Number(row.currentStatus === "nogNiet") * 3 + Number(row.previousStatus === "nogNiet") * 2;
      return score(b) - score(a) || a.pupil.localeCompare(b.pupil, "nl", { numeric: true });
    });

  const enrichment = pupils
    .map((pupil) => {
      const previousStatus = previousChecks[pupil];
      const currentStatus = currentChecks[pupil];

      return {
        currentStatus,
        previousStatus,
        pupil,
      };
    })
    .filter((row) => enrichmentStatuses.has(row.currentStatus) || (!row.currentStatus && enrichmentStatuses.has(row.previousStatus)))
    .sort((a, b) => {
      const score = (row) => Number(row.currentStatus === "heelGoed") * 3 + Number(row.previousStatus === "heelGoed");
      return score(b) - score(a) || a.pupil.localeCompare(b.pupil, "nl", { numeric: true });
    });

  const previousValues = Object.values(previousChecks);
  const previousFilled = previousValues.filter(Boolean).length;
  const previousMastered = previousValues.filter((status) => masteredStatuses.has(status)).length;

  return {
    enrichment,
    followUpGoals,
    prerequisiteGoals,
    previousDate,
    previousFilled,
    previousGoal,
    previousMastered,
    support,
  };
}

function usePersistedTracker() {
  const [tracker, setTracker] = useState(loadState);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(tracker));
  }, [tracker]);

  function updateTracker(patch) {
    setTracker((current) => ({
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
  }

  return [tracker, updateTracker];
}

function App() {
  const [tracker, updateTracker] = usePersistedTracker();
  const [activeTab, setActiveTab] = useState("check");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const goalById = useMemo(() => new Map(wigGoals.map((goal) => [goal.id, goal])), []);
  const pupils = useMemo(() => parsePupils(tracker.pupilInput), [tracker.pupilInput]);
  const availableBlocks = useMemo(() => blocksForGroup(tracker.selectedGroup), [tracker.selectedGroup]);
  const availableGoals = useMemo(
    () => goalsForBlock(tracker.selectedGroup, tracker.selectedBlock),
    [tracker.selectedBlock, tracker.selectedGroup],
  );
  const selectedGoal = goalById.get(tracker.selectedGoalId) || availableGoals[0] || wigGoals[0];
  const currentChecks = tracker.checkData[selectedGoal?.id] || {};
  const goalInsight = buildGoalInsight({
    checkData: tracker.checkData,
    goalDates: tracker.goalDates || {},
    pupils,
    selectedDate: tracker.measurementDate,
    selectedGoal,
  });

  const supportPupils = goalInsight.support.map((row) => row.pupil);
  const enrichmentPupils = goalInsight.enrichment.map((row) => row.pupil);
  const attentionPupils = pupils.filter((pupil) => currentChecks[pupil] === "nogNiet");
  const achievedPupils = pupils.filter((pupil) => currentChecks[pupil] === "naarBehoren");
  const challengePupils = pupils.filter((pupil) => currentChecks[pupil] === "heelGoed");

  const visiblePupils = pupils.filter((pupil) => {
    const status = currentChecks[pupil];
    const matchesQuery = !query || pupil.toLowerCase().includes(query.toLowerCase());

    if (!matchesQuery) {
      return false;
    }
    if (filter === "open") {
      return !status;
    }
    if (filter === "attention") {
      return status === "nogNiet";
    }
    if (filter === "mastered") {
      return masteredStatuses.has(status);
    }
    if (filter === "support") {
      return supportPupils.includes(pupil);
    }
    if (filter === "enrichment") {
      return enrichmentPupils.includes(pupil);
    }
    return true;
  });

  const counts = pupils.reduce(
    (result, pupil) => {
      const status = currentChecks[pupil];
      if (!status) {
        result.open += 1;
        return result;
      }
      result.filled += 1;
      result.byStatus[status] = (result.byStatus[status] || 0) + 1;
      if (masteredStatuses.has(status)) {
        result.mastered += 1;
      }
      if (status === "nogNiet") {
        result.attention += 1;
      }
      if (status === "ziek") {
        result.absent += 1;
      }
      return result;
    },
    { absent: 0, attention: 0, byStatus: {}, filled: 0, mastered: 0, open: 0 },
  );

  const presentFilled = Math.max(counts.filled - counts.absent, 0);
  const completion = percentage(counts.filled, pupils.length);
  const mastery = percentage(counts.mastered, presentFilled);
  const hasAnyData = Object.values(tracker.checkData).some((rows) => Object.values(rows || {}).some(Boolean));
  const trackedGoals = Object.entries(tracker.checkData)
    .map(([goalId, rows]) => {
      const goal = goalById.get(goalId);
      const values = Object.values(rows || {});
      const filled = values.filter(Boolean).length;
      const absent = values.filter((status) => status === "ziek").length;
      const mastered = values.filter((status) => masteredStatuses.has(status)).length;
      const attention = values.filter((status) => status === "nogNiet").length;
      const challenge = values.filter((status) => status === "heelGoed").length;

      return {
        attention,
        challenge,
        filled,
        goal,
        goalDate: tracker.goalDates?.[goalId],
        goalId,
        mastered,
        score: percentage(mastered, Math.max(filled - absent, 0)),
      };
    })
    .filter((row) => row.filled)
    .sort((a, b) => {
      if (!a.goal || !b.goal) {
        return a.goalId.localeCompare(b.goalId);
      }
      return compareGoals(a.goal, b.goal);
    });

  function setStatusForPupil(pupil, status) {
    const nextGoalChecks = { ...(tracker.checkData[selectedGoal.id] || {}) };

    if (nextGoalChecks[pupil] === status) {
      delete nextGoalChecks[pupil];
    } else {
      nextGoalChecks[pupil] = status;
    }

    updateTracker({
      checkData: {
        ...tracker.checkData,
        [selectedGoal.id]: nextGoalChecks,
      },
      goalDates: {
        ...(tracker.goalDates || {}),
        [selectedGoal.id]: tracker.measurementDate,
      },
    });
  }

  function setStatusForVisible(status) {
    updateTracker({
      checkData: {
        ...tracker.checkData,
        [selectedGoal.id]: {
          ...(tracker.checkData[selectedGoal.id] || {}),
          ...Object.fromEntries(visiblePupils.map((pupil) => [pupil, status])),
        },
      },
      goalDates: {
        ...(tracker.goalDates || {}),
        [selectedGoal.id]: tracker.measurementDate,
      },
    });
  }

  function clearSelectedGoal() {
    if (!window.confirm("Wis alle data voor dit doel?")) {
      return;
    }

    const nextCheckData = { ...tracker.checkData };
    const nextGoalDates = { ...(tracker.goalDates || {}) };
    delete nextCheckData[selectedGoal.id];
    delete nextGoalDates[selectedGoal.id];
    updateTracker({ checkData: nextCheckData, goalDates: nextGoalDates });
  }

  function resetTracker() {
    if (!window.confirm("Wis alle trackerdata?")) {
      return;
    }

    updateTracker({
      ...createDefaultState(),
      updatedAt: new Date().toISOString(),
    });
    setFilter("all");
    setQuery("");
    setActiveTab("check");
  }

  function changeGroup(nextGroup) {
    const selectedGroup = Number(nextGroup);
    const selectedBlock = blocksForGroup(selectedGroup)[0];
    const selectedGoal = firstGoalFor(selectedGroup, selectedBlock);
    const nextPupils = Array.from({ length: 28 }, (_, index) => `${selectedGroup}-${String(index + 1).padStart(2, "0")}`);

    updateTracker({
      pupilInput: nextPupils.join("\n"),
      selectedBlock,
      selectedGoalId: selectedGoal.id,
      selectedGroup,
    });
  }

  function changeBlock(nextBlock) {
    const selectedBlock = Number(nextBlock);
    const selectedGoal = firstGoalFor(tracker.selectedGroup, selectedBlock);

    updateTracker({
      selectedBlock,
      selectedGoalId: selectedGoal.id,
    });
  }

  function exportTrackerData() {
    const rows = [
      ["klas", "groep", "blok", "les", "domein", "doel", "meetdatum", "leerling", "status", "score"],
    ];

    Object.entries(tracker.checkData).forEach(([goalId, checks]) => {
      const goal = goalById.get(goalId);
      if (!goal) {
        return;
      }

      Object.entries(checks || {}).forEach(([pupil, status]) => {
        if (!status) {
          return;
        }

        rows.push([
          tracker.className,
          goal.group,
          goal.block,
          goal.lesson,
          goal.domain,
          goal.lessonGoal,
          tracker.goalDates?.[goalId] || tracker.measurementDate,
          pupil,
          statusLabel(status),
          statuses.find((item) => item.id === status)?.score ?? "",
        ]);
      });
    });

    downloadCsv(`doelcheck-${tracker.className.replace(/\s+/g, "-").toLowerCase()}-${tracker.measurementDate}.csv`, rows);
  }

  function selectTrackedGoal(row) {
    if (!row?.goal) {
      return;
    }

    updateTracker({
      selectedBlock: row.goal.block,
      selectedGoalId: row.goalId,
      selectedGroup: row.goal.group,
    });
    setActiveTab("analysis");
  }

  return (
    <main className="app-shell">
      <header className="site-header">
        <div className="brand-mark">
          <img alt="Doelcheck" src={doelcheckLogo} />
          <span>Leskompas</span>
        </div>

        <nav aria-label="Doelcheck navigatie" className="tab-nav">
          {tabs.map((tab) => (
            <button
              aria-pressed={activeTab === tab.id}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <span className="save-chip">{tracker.updatedAt ? "Opgeslagen" : "Feedbackmodus"}</span>
          <button className="ghost-button" disabled={!hasAnyData} onClick={exportTrackerData} type="button">
            CSV
          </button>
        </div>
      </header>

      <section className="lesson-strip" aria-label="Lesinstellingen">
        <EditableField label="Klas" value={tracker.className}>
          <input
            value={tracker.className}
            onChange={(event) => updateTracker({ className: event.target.value })}
            type="text"
          />
        </EditableField>
        <EditableField label="Groep" value={`Groep ${tracker.selectedGroup}`}>
          <select value={tracker.selectedGroup} onChange={(event) => changeGroup(event.target.value)}>
            {groups.map((group) => (
              <option key={group} value={group}>
                Groep {group}
              </option>
            ))}
          </select>
        </EditableField>
        <EditableField label="Blok" value={`Blok ${tracker.selectedBlock}`}>
          <select value={tracker.selectedBlock} onChange={(event) => changeBlock(event.target.value)}>
            {availableBlocks.map((block) => (
              <option key={block} value={block}>
                Blok {block}
              </option>
            ))}
          </select>
        </EditableField>
        <EditableField label="Meetmoment" value={formatDateLabel(tracker.measurementDate)}>
          <input
            value={tracker.measurementDate}
            onChange={(event) => updateTracker({ measurementDate: event.target.value })}
            type="date"
          />
        </EditableField>
      </section>

      <section className="hero-grid">
        <section className="goal-stage">
          <label className="goal-picker">
            <span>Doel vandaag</span>
            <select
              value={selectedGoal.id}
              onChange={(event) => updateTracker({ selectedGoalId: event.target.value })}
            >
              {availableGoals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  Les {goal.lesson} - {goal.lessonGoal}
                </option>
              ))}
            </select>
          </label>

          <div className="goal-card">
            <div className="goal-meta">
              <span>{selectedGoal.sourceLabel}</span>
              <span>{selectedGoal.domain}</span>
              <span>{selectedGoal.foundation}</span>
            </div>
            <h1>{selectedGoal.lessonGoal}</h1>
            <p>Start hier: leg vast wat je vandaag ziet en maak van de check direct een actie voor morgen.</p>
            <div className="goal-progress">
              <strong>{counts.filled}/{pupils.length} ingevuld</strong>
              <div className="meter" aria-hidden="true">
                <span style={{ width: `${completion}%` }} />
              </div>
            </div>
          </div>
        </section>

        <section className="decision-panel" aria-label="Morgen doen">
          <div>
            <span className="panel-kicker">Meteen in beeld</span>
            <h2>Lesvoorbereiding voor morgen</h2>
          </div>
          <ActionCard count={counts.attention} label="Extra instructie" pupils={attentionPupils} tone="attention" />
          <ActionCard count={achievedPupils.length} label="Regulier mee" pupils={achievedPupils} tone="steady" />
          <ActionCard count={challengePupils.length} label="Uitdaging" pupils={challengePupils} tone="challenge" />
        </section>
      </section>

      <section className="metric-strip" aria-label="Samenvatting">
        <Metric label="Ingevuld" value={`${counts.filled}/${pupils.length}`} progress={completion} />
        <Metric label="Op koers" value={`${mastery}%`} progress={mastery} />
        <Metric label="Aandacht" value={counts.attention} progress={percentage(counts.attention, pupils.length)} tone="attention" />
        <Metric label="Afwezig" value={counts.absent} progress={percentage(counts.absent, pupils.length)} tone="muted" />
      </section>

      {activeTab === "check" ? (
        <LessonCheckView
          clearSelectedGoal={clearSelectedGoal}
          currentChecks={currentChecks}
          filter={filter}
          query={query}
          setFilter={setFilter}
          setQuery={setQuery}
          setStatusForPupil={setStatusForPupil}
          setStatusForVisible={setStatusForVisible}
          visiblePupils={visiblePupils}
        />
      ) : null}

      {activeTab === "analysis" ? (
        <AnalysisView
          counts={counts}
          goalInsight={goalInsight}
          mastery={mastery}
          onSelectGoal={selectTrackedGoal}
          selectedDate={tracker.measurementDate}
          selectedGoal={selectedGoal}
          trackedGoals={trackedGoals}
        />
      ) : null}

      {activeTab === "manage" ? (
        <ManageView
          currentGoalId={selectedGoal.id}
          exportTrackerData={exportTrackerData}
          hasAnyData={hasAnyData}
          pupils={pupils}
          resetTracker={resetTracker}
          setActiveTab={setActiveTab}
          selectTrackedGoal={selectTrackedGoal}
          trackedGoals={trackedGoals}
          tracker={tracker}
          updateTracker={updateTracker}
        />
      ) : null}
    </main>
  );
}

function EditableField({ children, label, value }) {
  return (
    <label className="setting-card">
      <span>{label}</span>
      <strong>{value}</strong>
      {children}
    </label>
  );
}

function ActionCard({ count, label, pupils, tone }) {
  const preview = pupils.slice(0, 4).join(", ");
  const extra = pupils.length > 4 ? ` +${pupils.length - 4}` : "";

  return (
    <article className={`action-card action-${tone}`}>
      <div>
        <strong>{label}</strong>
        <span>{preview ? `${preview}${extra}` : "Nog geen leerlingen"}</span>
      </div>
      <b>{count}</b>
    </article>
  );
}

function LessonCheckView({
  clearSelectedGoal,
  currentChecks,
  filter,
  query,
  setFilter,
  setQuery,
  setStatusForPupil,
  setStatusForVisible,
  visiblePupils,
}) {
  return (
    <section className="work-surface">
      <div className="panel-heading">
        <div>
          <span className="panel-kicker">Snel afvinken</span>
          <h2>{visiblePupils.length} leerlingen in beeld</h2>
        </div>
        <div className="table-tools">
          <input
            aria-label="Zoek leerling"
            placeholder="Zoek leerling"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
          />
          <select aria-label="Filter leerlingen" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">Alle</option>
            <option value="open">Niet ingevuld</option>
            <option value="attention">Aandacht</option>
            <option value="mastered">Behaald</option>
            <option value="support">Extra instructie</option>
            <option value="enrichment">Uitdaging</option>
          </select>
        </div>
      </div>

      <div className="bulk-row" aria-label="Bulkstatus">
        {statuses.map((status) => (
          <button
            className={`status-button status-${status.id}`}
            disabled={!visiblePupils.length}
            key={status.id}
            onClick={() => setStatusForVisible(status.id)}
            type="button"
          >
            <span>{status.short}</span>
            {status.label}
          </button>
        ))}
        <button className="ghost-button" disabled={!currentChecks || !Object.keys(currentChecks).length} onClick={clearSelectedGoal} type="button">
          Leeg doel
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Leerling</th>
              <th>Doelstatus</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            {visiblePupils.map((pupil) => {
              const activeStatus = currentChecks[pupil];

              return (
                <tr key={pupil}>
                  <th scope="row">{pupil}</th>
                  <td>
                    <div className="status-grid">
                      {statuses.map((status) => (
                        <button
                          aria-pressed={activeStatus === status.id}
                          className={`status-choice status-${status.id}`}
                          key={status.id}
                          onClick={() => setStatusForPupil(pupil, status.id)}
                          title={status.label}
                          type="button"
                        >
                          <span>{status.short}</span>
                          <b>{status.label}</b>
                        </button>
                      ))}
                    </div>
                  </td>
                  <td>
                    <span className={`data-chip ${activeStatus ? `status-${activeStatus}` : ""}`}>
                      {statusLabel(activeStatus)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function AnalysisView({
  counts,
  goalInsight,
  mastery,
  onSelectGoal,
  selectedDate,
  selectedGoal,
  trackedGoals,
}) {
  const trackedByGoalId = new Map(trackedGoals.map((row) => [row.goalId, row]));
  const currentTrackedGoal = trackedByGoalId.get(selectedGoal.id);
  const previousTrackedGoal = trackedByGoalId.get(goalInsight.previousGoal?.id);
  const previousScore = previousTrackedGoal?.score ?? percentage(goalInsight.previousMastered, goalInsight.previousFilled);

  return (
    <section className="analysis-layout">
      <section className="analysis-card network-card">
        <span className="panel-kicker">Doelnetwerk</span>
        <h2>Waarom deze leerlingen nu hulp nodig hebben</h2>

        <div className="network-list">
          <NetworkRow
            label="Voorwaarde"
            onClick={previousTrackedGoal ? () => onSelectGoal(previousTrackedGoal) : null}
            score={goalInsight.previousGoal ? `${previousScore}%` : "nog meten"}
            text={goalInsight.previousGoal?.lessonGoal || "Meet een eerder doel om voorkennis scherper te maken."}
          />
          <NetworkRow
            active
            label="Vandaag"
            onClick={currentTrackedGoal ? () => onSelectGoal(currentTrackedGoal) : null}
            score={currentTrackedGoal ? `${currentTrackedGoal.score}%` : "nu meten"}
            text={selectedGoal.lessonGoal}
          />
          {goalInsight.followUpGoals.slice(0, 2).map((goal) => {
            const trackedGoal = trackedByGoalId.get(goal.id);

            return (
              <NetworkRow
                key={goal.id}
                label="Vervolg"
                onClick={trackedGoal ? () => onSelectGoal(trackedGoal) : null}
                score={trackedGoal ? `${trackedGoal.score}%` : `B${goal.block} L${goal.lesson}`}
                text={goal.lessonGoal}
              />
            );
          })}
        </div>
      </section>

      <section className="analysis-card">
        <span className="panel-kicker">Klaar voor de toets</span>
        <h2>Toetsinformatie per doel zichtbaar maken</h2>
        <div className="analysis-metrics">
          <MiniStat label="Doel behaald" value={`${mastery}%`} note={`${counts.mastered} leerlingen`} />
          <MiniStat label="Extra instructie" value={counts.attention} note="morgen plannen" />
          <MiniStat label="Afwezig" value={counts.absent} note="niet meetellen" />
          <MiniStat label="Open" value={counts.open} note="nog checken" />
        </div>
        <div className="process-grid">
          <ProcessStep index="1" title="Rooster" text="Groep, blok, les en doel staan klaar voordat je begint." />
          <ProcessStep index="2" title="Voorkennis" text="Eerdere doelen laten zien waar uitval kan doorwerken." />
          <ProcessStep index="3" title="Lescheck" text="Status per leerling wordt direct vertaald naar instructiegroepen." />
          <ProcessStep index="4" title="Toets" text="Latere toetsinformatie kan per doel worden gekoppeld." />
        </div>
      </section>

      <section className="analysis-card">
        <AnalysisList
          emptyText="Geen leerlingen met extra instructie vanuit vorige of huidige data."
          items={goalInsight.support}
          title="Extra instructie"
          tone="support"
        />
      </section>

      <section className="analysis-card">
        <AnalysisList
          emptyText="Nog geen verrijkingsgroep zichtbaar."
          items={goalInsight.enrichment}
          title="Uitdaging"
          tone="enrichment"
        />
      </section>

      <section className="analysis-card span-full">
        <span className="panel-kicker">Voorkennis en vervolg</span>
        <div className="goal-link-grid">
          <GoalLinkList emptyText="Geen eerdere doelen in hetzelfde domein." goals={goalInsight.prerequisiteGoals} title="Doelen die hiervoor liggen" />
          <GoalLinkList emptyText="Geen opvolgende doelen in hetzelfde domein." goals={goalInsight.followUpGoals} title="Komt later terug in" />
        </div>
        <p className="analysis-note">
          Vorige relevante meting: {goalInsight.previousGoal ? `${dateContextLabel(goalInsight.previousDate, selectedDate)} - ${goalInsight.previousGoal.sourceLabel}` : "nog niet gemeten"}.
        </p>
      </section>
    </section>
  );
}

function NetworkRow({ active = false, label, onClick = null, score, text }) {
  const className = `${active ? "network-row active" : "network-row"}${onClick ? " clickable" : ""}`;

  if (onClick) {
    return (
      <button className={className} onClick={onClick} type="button">
        <span>{label}</span>
        <strong>{text}</strong>
        <b>{score}</b>
      </button>
    );
  }

  return (
    <div className={className}>
      <span>{label}</span>
      <strong>{text}</strong>
      <b>{score}</b>
    </div>
  );
}

function MiniStat({ label, note, value }) {
  return (
    <article className="mini-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function ProcessStep({ index, text, title }) {
  return (
    <article className="process-step">
      <span>{index}. {title}</span>
      <strong>{title === "Lescheck" ? "Wat zie ik vandaag?" : title === "Voorkennis" ? "Wat ligt ervoor?" : title === "Toets" ? "Kwam het terug?" : "Welke les is nu?"}</strong>
      <p>{text}</p>
    </article>
  );
}

function AnalysisList({ emptyText, items, title, tone }) {
  return (
    <div className={`analysis-list analysis-${tone}`}>
      <div className="analysis-list-head">
        <strong>{title}</strong>
        <span>{items.length}</span>
      </div>
      <div className="analysis-tags">
        {items.length ? (
          items.slice(0, 12).map((item) => (
            <span key={item.pupil} title={`${statusLabel(item.previousStatus)} -> ${statusLabel(item.currentStatus)}`}>
              <b>{item.pupil}</b>
              <small>
                {item.currentStatus ? statusLabel(item.currentStatus) : statusLabel(item.previousStatus)}
              </small>
            </span>
          ))
        ) : (
          <p>{emptyText}</p>
        )}
      </div>
    </div>
  );
}

function GoalLinkList({ emptyText, goals, title }) {
  return (
    <div className="goal-link-list">
      <strong>{title}</strong>
      {goals.length ? (
        goals.map((goal) => (
          <span key={goal.id}>
            <b>B{goal.block} L{goal.lesson}</b>
            {goal.lessonGoal}
          </span>
        ))
      ) : (
        <p>{emptyText}</p>
      )}
    </div>
  );
}

function ManageView({
  currentGoalId,
  exportTrackerData,
  hasAnyData,
  pupils,
  resetTracker,
  selectTrackedGoal,
  trackedGoals,
  tracker,
  updateTracker,
}) {
  return (
    <section className="manage-layout">
      <section className="manage-panel">
        <div className="panel-heading compact">
          <div>
            <span className="panel-kicker">Klaslijst</span>
            <h2>{pupils.length} leerlingen</h2>
          </div>
        </div>
        <textarea
          aria-label="Leerlingen"
          value={tracker.pupilInput}
          onChange={(event) => updateTracker({ pupilInput: event.target.value })}
          spellCheck="false"
        />
      </section>

      <section className="manage-panel">
        <div className="panel-heading compact">
          <div>
            <span className="panel-kicker">Gemeten doelen</span>
            <h2>{trackedGoals.length} doelen</h2>
          </div>
        </div>
        <div className="history-list">
          {trackedGoals.length ? (
            trackedGoals.map((row) => (
              <button
                className={row.goalId === currentGoalId ? "active" : ""}
                key={row.goalId}
                onClick={() => selectTrackedGoal(row)}
                type="button"
              >
                <span>{row.goal ? `G${row.goal.group} B${row.goal.block} L${row.goal.lesson}` : row.goalId}</span>
                <strong>{row.score}%</strong>
              </button>
            ))
          ) : (
            <p>Geen data.</p>
          )}
        </div>
      </section>

      <section className="manage-panel">
        <div className="panel-heading compact">
          <div>
            <span className="panel-kicker">Feedbackversie</span>
            <h2>Lokale opslag</h2>
          </div>
        </div>
        <div className="storage-box">
          <p>Deze versie bewaart data in deze browser. Dat is goed voor een besloten feedbackronde en kan later worden uitgebreid met accounts en online opslag.</p>
          <div className="manage-actions">
            <button className="ghost-button" disabled={!hasAnyData} onClick={exportTrackerData} type="button">
              Exporteer CSV
            </button>
            <button className="danger-button" onClick={resetTracker} type="button">
              Wis trackerdata
            </button>
          </div>
        </div>
      </section>
    </section>
  );
}

function Metric({ label, progress, tone = "default", value }) {
  return (
    <article className={`metric metric-${tone}`}>
      <div className="metric-top">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="meter" aria-hidden="true">
        <span style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }} />
      </div>
    </article>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

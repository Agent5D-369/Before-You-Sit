const SCORECARD = (() => {
  const config = {
    questions: [
      { id: 'q1', category: 'screening' },
      { id: 'q2', category: 'screening' },
      { id: 'q3', category: 'roles' },
      { id: 'q4', category: 'roles' },
      { id: 'q5', category: 'thresholds' },
      { id: 'q6', category: 'thresholds' },
      { id: 'q7', category: 'containment' },
      { id: 'q8', category: 'containment' },
      { id: 'q9', category: 'integrity' },
      { id: 'q10', category: 'integrity' },
      { id: 'q11', category: 'aftercare' },
      { id: 'q12', category: 'aftercare' }
    ],
    categoryOrder: ['screening', 'roles', 'thresholds', 'containment', 'integrity', 'aftercare'],
    categoryNames: {
      screening: 'Screening and discernment',
      roles: 'Role clarity',
      thresholds: 'Crisis thresholds',
      containment: 'Containment capacity',
      integrity: 'Integrity and safety culture',
      aftercare: 'Communication and aftercare'
    },
    buckets: {
      fragile: { key: 'fragile', title: 'Fragile Container', file: 'results-fragile-container.html', min: 12, max: 27, badgeClass: 'fragile' },
      heart: { key: 'heart', title: 'Heart-Led, Underprepared', file: 'results-heart-led-underprepared.html', min: 28, max: 39, badgeClass: 'heart' },
      reactive: { key: 'reactive', title: 'Reactive, Not Ready', file: 'results-reactive-not-ready.html', min: 40, max: 50, badgeClass: 'reactive' },
      grounded: { key: 'grounded', title: 'Grounded and Guarded', file: 'results-grounded-and-guarded.html', min: 51, max: 60, badgeClass: 'grounded' }
    }
  };

  function sanitizeValues(values) {
    if (!Array.isArray(values) || values.length !== config.questions.length) return null;
    const cleaned = values.map((value) => Number(value));
    const valid = cleaned.every((value) => Number.isInteger(value) && value >= 1 && value <= 5);
    return valid ? cleaned : null;
  }

  function analyze(values) {
    const cleaned = sanitizeValues(values);
    if (!cleaned) return null;

    const total = cleaned.reduce((sum, value) => sum + value, 0);
    const categoryAverages = {};
    config.categoryOrder.forEach((key) => {
      categoryAverages[key] = [];
    });

    config.questions.forEach((question, index) => {
      categoryAverages[question.category].push(cleaned[index]);
    });

    Object.keys(categoryAverages).forEach((key) => {
      const list = categoryAverages[key];
      categoryAverages[key] = Number((list.reduce((a, b) => a + b, 0) / list.length).toFixed(2));
    });

    const topGaps = config.categoryOrder
      .slice()
      .sort((a, b) => {
        const diff = categoryAverages[a] - categoryAverages[b];
        if (diff !== 0) return diff;
        return config.categoryOrder.indexOf(a) - config.categoryOrder.indexOf(b);
      })
      .slice(0, 3);

    let bucket = config.buckets.fragile;
    Object.values(config.buckets).forEach((candidate) => {
      if (total >= candidate.min && total <= candidate.max) bucket = candidate;
    });

    return { total, categoryAverages, topGaps, bucket };
  }

  function status(value) {
    if (value <= 2.4) return 'Critical gap';
    if (value <= 3.4) return 'Unstable';
    if (value <= 4.2) return 'Functional but vulnerable';
    return 'Strong';
  }

  const key = 'bysReadinessV2';
  function clearSession(){ try { sessionStorage.removeItem(key); } catch (_) {} }
  function saveSession(values){ const answers=sanitizeValues(values); if(!answers) return false; try { sessionStorage.setItem(key, JSON.stringify({answers,expiresAt:Date.now()+30*60*1000})); return true; } catch (_) { return false; } }
  function readSession(){ try { const saved=JSON.parse(sessionStorage.getItem(key)||'null'); if(saved && Number.isFinite(saved.expiresAt) && saved.expiresAt>Date.now()) { const valid=sanitizeValues(saved.answers); if(valid) return valid; } } catch (_) {} clearSession(); return null; }
  return { config, sanitizeValues, analyze, status, saveSession, readSession, clearSession };
})();
window.SCORECARD = SCORECARD;

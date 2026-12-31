(function () {
  const page = document.querySelector('[data-result-page]');
  if (!page || !window.SCORECARD) return;

  const expected = page.dataset.resultPage;
  const hadLegacyQuery=Boolean(location.search);
  if(hadLegacyQuery){ try{ history.replaceState(null,'',location.pathname); }catch(_){} location.replace('scorecard.html'); return; }
  const answers=SCORECARD.readSession();
  const analysis=SCORECARD.analyze(answers);
  if(!analysis){ location.replace('scorecard.html'); return; }
  if(analysis.bucket.key!==expected){ location.replace(analysis.bucket.file); return; }
  page.hidden=false;
  const clear=()=>{ SCORECARD.clearSession(); location.replace('scorecard.html'); };
  document.querySelector('[data-clear-result]')?.addEventListener('click', clear);
  window.addEventListener('pageshow',()=>{ if(!SCORECARD.readSession()) clear(); });
  setTimeout(()=>{ if(!SCORECARD.readSession()) clear(); },30*60*1000);
  document.querySelectorAll('[data-score-total]').forEach((node) => {
    node.textContent = `${analysis.total}/60`;
  });

  const shareUrl = new URL("scorecard.html", location.href).href;
  document.querySelectorAll('[data-copy-url], [data-share-url]').forEach((button) => {
    button.dataset.copyUrl = shareUrl;
    button.dataset.shareUrl = shareUrl;
  });
  const shareNode = document.querySelector('[data-computed-share-url]');
  if (shareNode) shareNode.textContent = shareUrl;

  const gapList = document.querySelector('[data-gap-list]');
  if (gapList) {
    gapList.innerHTML = '';
    analysis.topGaps.forEach((key) => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = SCORECARD.config.categoryNames[key];
      gapList.appendChild(span);
    });
  }

  const categoryList = document.querySelector('[data-category-list]');
  if (categoryList) {
    categoryList.innerHTML = '';
    SCORECARD.config.categoryOrder.forEach((key) => {
      const item = document.createElement('div');
      item.className = 'result-item';
      item.innerHTML = `<strong>${SCORECARD.config.categoryNames[key]}</strong><span>${analysis.categoryAverages[key].toFixed(1)}/5 · ${SCORECARD.status(analysis.categoryAverages[key])}</span>`;
      categoryList.appendChild(item);
    });
  }

})();

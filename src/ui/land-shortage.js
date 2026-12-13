// Land shortage: when pasture, meadow and market garden do not fit the farm, the results are
// greyed out and a message above them offers two fixes: lease the missing land, or take it from
// the pasture (and then the meadow). The fixes themselves are computed by the model (land-shortage.js).

function renderLandShortage(results) {
  const missingHa = results.landShortageHa;
  const isShort = missingHa > 0;
  document.body.classList.toggle('land-short', isShort);
  byId('land-shortage').hidden = !isShort;
  if (!isShort) return;

  const hectares = value => formatNumber(value, 1);
  const lease = leaseMissingLand(params);
  const shrink = shrinkPastureToFit(params);
  byId('land-shortage-text').textContent = t('landShortage.message', { hectares: hectares(missingHa) });

  const leaseButton = byId('land-shortage-lease');
  leaseButton.disabled = lease.addedHa <= 0;
  leaseButton.textContent = t('landShortage.lease', {
    hectares: hectares(lease.addedHa),
    rent: formatPlnExact(lease.yearlyRent),
  });

  const shrinkButton = byId('land-shortage-shrink');
  const takesMeadow = shrink.meadowHa < params.meadowHa;
  shrinkButton.disabled = shrink.removedHa <= 0;
  shrinkButton.textContent = t(
    takesMeadow ? 'landShortage.shrinkPastureAndMeadow' : 'landShortage.shrinkPasture',
    {
      hectares: hectares(shrink.removedHa),
    }
  );

  byId('land-shortage-note').textContent =
    lease.remainingHa > 0
      ? t('landShortage.leaseLimit', {
          maximum: hectares(parameterById('leasedHa').max),
          remaining: hectares(lease.remainingHa),
        })
      : '';
}

/** Applies one fix as a single step of the "previous data" history. */
function applyLandShortageFix(changes) {
  endHistoryStep();
  params = { ...params, ...changes };
  syncInputs();
  onParamsChanged();
}

function bindLandShortage() {
  byId('land-shortage-lease').addEventListener('click', () =>
    applyLandShortageFix({ leasedHa: leaseMissingLand(params).leasedHa })
  );
  byId('land-shortage-shrink').addEventListener('click', () => {
    const { pastureHa, meadowHa } = shrinkPastureToFit(params);
    applyLandShortageFix({ pastureHa, meadowHa });
  });
}

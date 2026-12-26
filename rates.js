'use strict';

// Taiwan Post & CVS shipping tariff baseline (2025-2026 public announcements).
// All weights in grams (g), dimensions in centimeters (cm), prices in NTD.
(function (root) {
  const LETTER_TIERS = [
    [20, 8],
    [50, 16],
    [100, 24],
    [250, 40],
    [500, 72],
    [1000, 112],
    [2000, 160]
  ];

  function calcLetterBasePrice(weightG) {
    for (const [maxG, price] of LETTER_TIERS) {
      if (weightG <= maxG) return price;
    }
    const extraKg = Math.ceil((weightG - 2000) / 1000);
    return 160 + extraKg * 48;
  }

  function calcParcelPrice(weightG, isIsland) {
    if (weightG <= 5000) return isIsland ? 100 : 80;
    if (weightG <= 10000) return isIsland ? 125 : 100;
    if (weightG <= 15000) return isIsland ? 150 : 120;
    return isIsland ? 180 : 145;
  }

  const SERVICES = [
    {
      id: 'post-letter',
      carrier: 'post',
      tracked: false,
      offshore: true,
      maxWeightG: 20000,
      maxSumCm: 90,
      maxSideCm: 60,
      minFaceCm: [14, 9],
      letterOnly: true,
      bagFee: 0,
      priceFn: (w) => calcLetterBasePrice(w),
      specKey: 'specPostLetter'
    },
    {
      id: 'post-small-packet',
      carrier: 'post',
      tracked: false,
      offshore: true,
      maxWeightG: 1000,
      maxSumCm: 90,
      maxSideCm: 60,
      minFaceCm: [14, 9],
      bagFee: 0,
      priceFn: (w) => Math.max(1, Math.ceil(w / 100)) * 12,
      specKey: 'specPostSmallPacket'
    },
    {
      id: 'post-reg-letter',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      maxSumCm: 90,
      maxSideCm: 60,
      minFaceCm: [14, 9],
      letterOnly: true,
      bagFee: 0,
      priceFn: (w) => calcLetterBasePrice(w) + 20,
      specKey: 'specPostRegLetter'
    },
    {
      id: 'post-bag-1',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 1000,
      pouchCm: [16, 28],
      fragileWarning: true,
      bagFee: 1,
      priceFn: () => 37,
      specKey: 'specPostBag1'
    },
    {
      id: 'fami-mini',
      carrier: 'fami',
      tracked: true,
      offshore: false,
      maxWeightG: 5000,
      pouchCm: [23, 32],
      fragileWarning: true,
      bagFee: 3,
      priceFn: () => 42,
      specKey: 'specFamiMini'
    },
    {
      id: 'shopee-std',
      carrier: 'shopee',
      tracked: true,
      offshore: false,
      maxWeightG: 5000,
      maxSumCm: 105,
      maxSideCm: 45,
      minFaceCm: [15, 10],
      bagFee: 0,
      priceFn: () => 45,
      specKey: 'specShopeeStd'
    },
    {
      id: 'post-bag-2',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 1000,
      pouchCm: [23, 32],
      fragileWarning: true,
      bagFee: 2,
      priceFn: () => 50,
      specKey: 'specPostBag2'
    },
    {
      id: 'post-reg-small-packet',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 1000,
      maxSumCm: 90,
      maxSideCm: 60,
      minFaceCm: [14, 9],
      bagFee: 0,
      priceFn: (w) => Math.max(1, Math.ceil(w / 100)) * 12 + 20,
      specKey: 'specPostRegSmallPacket'
    },
    {
      id: 'seven-eco',
      carrier: 'seven',
      tracked: true,
      offshore: false,
      maxWeightG: 5000,
      pouchCm: [23, 32],
      fragileWarning: true,
      bagFee: 3,
      priceFn: () => 58,
      specKey: 'specSevenEco'
    },
    {
      id: 'seven-std',
      carrier: 'seven',
      tracked: true,
      offshore: true,
      maxWeightG: 10000,
      maxSumCm: 105,
      maxSideCm: 45,
      minFaceCm: [15, 10],
      bagFee: 0,
      priceFn: (_, isIsland) => (isIsland ? 100 : 60),
      specKey: 'specSevenStd'
    },
    {
      id: 'fami-std',
      carrier: 'fami',
      tracked: true,
      offshore: true,
      maxWeightG: 10000,
      maxSumCm: 105,
      maxSideCm: 45,
      minFaceCm: [15, 10],
      bagFee: 0,
      priceFn: (_, isIsland) => (isIsland ? 100 : 60),
      specKey: 'specFamiStd'
    },
    {
      id: 'post-bag-3',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 1000,
      pouchCm: [28, 38],
      fragileWarning: true,
      bagFee: 2,
      priceFn: () => 62,
      specKey: 'specPostBag3'
    },
    {
      id: 'post-pouch-1',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      boxCm: [31, 23, 3],
      bagFee: 0,
      priceFn: () => 65,
      specKey: 'specPostPouch1'
    },
    {
      id: 'post-box-5',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      boxCm: [23, 14, 13],
      bagFee: 0,
      priceFn: () => 65,
      specKey: 'specPostBox5'
    },
    {
      id: 'post-pouch-2',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      pouchCm: [22, 29.5],
      bagFee: 0,
      priceFn: () => 70,
      specKey: 'specPostPouch2'
    },
    {
      id: 'post-box-1',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      boxCm: [31, 22.8, 10.3],
      bagFee: 0,
      priceFn: () => 80,
      specKey: 'specPostBox1'
    },
    {
      id: 'post-box-2',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      boxCm: [23, 19, 18],
      bagFee: 0,
      priceFn: () => 80,
      specKey: 'specPostBox2'
    },
    {
      id: 'post-box-4',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      boxCm: [62.5, 10, 10],
      bagFee: 0,
      priceFn: () => 80,
      specKey: 'specPostBox4'
    },
    {
      id: 'post-parcel',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      maxSumCm: 150,
      bagFee: 0,
      priceFn: (w, isIsland) => calcParcelPrice(w, isIsland),
      specKey: 'specPostParcel'
    },
    {
      id: 'post-box-3',
      carrier: 'post',
      tracked: true,
      offshore: true,
      maxWeightG: 20000,
      boxCm: [39.5, 27.5, 23],
      bagFee: 0,
      priceFn: () => 110,
      specKey: 'specPostBox3'
    },
    {
      id: 'seven-120',
      carrier: 'seven',
      tracked: true,
      offshore: false,
      maxWeightG: 10000,
      boxCm: [45, 40, 35],
      bagFee: 25,
      priceFn: () => 150,
      specKey: 'specSeven120'
    }
  ];

  const PRESETS = {
    letter: { weightG: 20, lengthCm: 22, widthCm: 11, heightCm: 0.5, rigid: false },
    apparel: { weightG: 350, lengthCm: 25, widthCm: 20, heightCm: 4, rigid: false },
    book: { weightG: 500, lengthCm: 21, widthCm: 15, heightCm: 2.5, rigid: true },
    medium: { weightG: 1800, lengthCm: 30, widthCm: 22, heightCm: 15, rigid: true }
  };

  function fitsPouch(dimsDesc, pouchCm, rigid) {
    const [d1, d2, d3] = dimsDesc;
    const [pw, ph] = pouchCm;
    const thickness = rigid ? d3 : d3 * 0.5;
    return d2 + thickness <= pw + 1e-6 && d1 + thickness <= ph + 1e-6;
  }

  function fitsBox(dimsDesc, boxCm) {
    const sortedBox = [...boxCm].sort((a, b) => b - a);
    return dimsDesc[0] <= sortedBox[0] + 1e-6 &&
      dimsDesc[1] <= sortedBox[1] + 1e-6 &&
      dimsDesc[2] <= sortedBox[2] + 1e-6;
  }

  function evaluateShipping(input) {
    const weightG = Number(input?.weightG);
    const lengthCm = Number(input?.lengthCm);
    const widthCm = Number(input?.widthCm);
    const heightCm = Number(input?.heightCm);
    const requireTracking = Boolean(input?.requireTracking);
    const rigid = Boolean(input?.rigid);
    const isIsland = Boolean(input?.isIsland);

    if (![weightG, lengthCm, widthCm, heightCm].every((n) => Number.isFinite(n) && n > 0)) {
      return { valid: false, eligible: [], ineligible: [], dimsDesc: [0, 0, 0], sumCm: 0 };
    }

    const dimsDesc = [lengthCm, widthCm, heightCm].sort((a, b) => b - a);
    const sumCm = Math.round((dimsDesc[0] + dimsDesc[1] + dimsDesc[2]) * 10) / 10;

    const eligible = [];
    const ineligible = [];

    for (const svc of SERVICES) {
      const reasons = [];

      if (requireTracking && !svc.tracked) {
        reasons.push({ type: 'tracking' });
      }
      if (isIsland && !svc.offshore) {
        reasons.push({ type: 'island' });
      }
      if (weightG > svc.maxWeightG) {
        reasons.push({ type: 'weight', limitG: svc.maxWeightG, actualG: weightG });
      }
      if (svc.maxSumCm !== undefined && sumCm > svc.maxSumCm + 1e-6) {
        reasons.push({ type: 'sum', limitCm: svc.maxSumCm, actualCm: sumCm });
      }
      if (svc.maxSideCm !== undefined && dimsDesc[0] > svc.maxSideCm + 1e-6) {
        reasons.push({ type: 'side', limitCm: svc.maxSideCm, actualCm: dimsDesc[0] });
      }
      if (svc.pouchCm && !fitsPouch(dimsDesc, svc.pouchCm, rigid)) {
        reasons.push({ type: 'pouch', pouchCm: svc.pouchCm });
      }
      if (svc.boxCm && !fitsBox(dimsDesc, svc.boxCm)) {
        reasons.push({ type: 'box', boxCm: svc.boxCm });
      }

      const total = svc.priceFn(weightG, isIsland);
      const smallFaceNote = Boolean(
        svc.minFaceCm && (dimsDesc[0] < svc.minFaceCm[0] || dimsDesc[1] < svc.minFaceCm[1])
      );

      if (reasons.length === 0) {
        eligible.push({
          id: svc.id,
          carrier: svc.carrier,
          tracked: svc.tracked,
          offshore: svc.offshore,
          letterOnly: Boolean(svc.letterOnly),
          fragileWarning: Boolean(svc.fragileWarning && rigid),
          smallFaceNote,
          minFaceCm: svc.minFaceCm || null,
          bagFee: svc.bagFee,
          shippingFee: total - svc.bagFee,
          total,
          specKey: svc.specKey
        });
      } else {
        ineligible.push({
          id: svc.id,
          carrier: svc.carrier,
          total,
          reasons
        });
      }
    }

    eligible.sort((a, b) => {
      if (a.total !== b.total) return a.total - b.total;
      if (a.tracked !== b.tracked) return a.tracked ? -1 : 1;
      return 0;
    });

    return {
      valid: true,
      eligible,
      ineligible,
      dimsDesc,
      sumCm,
      weightG,
      requireTracking,
      rigid,
      isIsland
    };
  }

  const api = { SERVICES, PRESETS, evaluateShipping, fitsPouch, fitsBox };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ShippingRates = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

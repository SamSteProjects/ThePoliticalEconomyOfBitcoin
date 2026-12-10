/** Educational slices of archived accounting and dispatch models. */
const DAY = 86400;
const HASH_PER_EH = 1e18;
const EPOCH = 2016;

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export const expectedBlocks = (work, difficulty) => DAY * work * HASH_PER_EH / (difficulty * 2**32);

export function mining({ price, electricity, efficiency, difficulty, subsidy, fee, apr, capacity }) {
  const pue = 1.1;
  const cashCost = efficiency * 24000 * pue * electricity + 3200;
  const revenuePerEH = expectedBlocks(1, difficulty * 1e12) * (subsidy + fee) * price;
  const desired = clamp(.5 + (revenuePerEH / Math.max(1, cashCost) - 1) / .58, .06, 1);
  const work = capacity * (1 + .16 * (desired - 1));
  const kwh = work * efficiency * 24000 * pue;
  const financing = capacity * 14e6 * apr / 365;
  const revenue = work * revenuePerEH;
  const operatingMargin = revenue - work * cashCost - capacity * 3200 - financing;
  const plannedAddition = revenuePerEH / cashCost > 1.35 ? capacity * .0009 : 0;
  return { revenue, work, kwh, financing, operatingMargin, plannedAddition, retirements: capacity * .1 / 365 };
}

export function credit({ base, deposit, loan, draw, repayment, reserve }) {
  const actualRepayment = Math.min(repayment, loan, deposit);
  const postRepaymentDeposits = deposit - actualRepayment;
  const maximumDraw = reserve > 0 ? Math.max(0, base / reserve - postRepaymentDeposits) : draw;
  const eligible = Math.min(draw, maximumDraw);
  const delta = eligible - actualRepayment;
  return { base, deposits: deposit + delta, loans: loan + delta, eligible, repayment: actualRepayment, delta };
}

export function fragility({ cash, btc, mark, depth, impact, due, haircut, refinance, lag }) {
  const lendingValue = mark * (1 - haircut);
  const borrowing = Math.min(refinance, btc * lendingValue);
  const encumbered = lendingValue > 0 ? borrowing / lendingValue : 0;
  const needed = Math.max(0, due - cash - borrowing);
  const offered = Math.min(Math.max(0, btc - encumbered), needed / Math.max(1, mark));
  const filled = lag > 0 ? 0 : Math.min(offered, depth);
  const averagePrice = Math.max(0, mark - impact * filled / 2);
  const proceeds = filled * averagePrice;
  const lenderShortfall = Math.max(0, due - cash - borrowing - proceeds);
  const unencumberedRecovery = Math.max(0, btc - encumbered - filled) * mark;
  const conditionalLenderLoss = Math.max(0, lenderShortfall - unencumberedRecovery);
  return { borrowing, encumbered, filled, proceeds, averagePrice, lenderShortfall, conditionalLenderLoss };

}

export function retarget({ work, difficulty, progress, age, days }) {
  let blocks = 0;
  let retargets = 0;
  while (days > 1e-10) {
    const rate = expectedBlocks(work, difficulty);
    if (rate <= 0) return { blocks, difficulty, progress, age: age + days, retargets };
    const step = Math.min(days, (EPOCH - progress) / rate);
    const generated = rate * step;
    blocks += generated;
    progress += generated;
    age += step;
    days -= step;
    if (progress >= EPOCH - 1e-7) {
      difficulty *= clamp(14 / age, .25, 4);
      retargets++;
      progress = 0;
      age = 0;
    }
  }
  return { blocks, difficulty, progress, age, retargets };
}

export function security({ work, difficulty, progress, age, days, price, subsidy, fee }) {
  const path = retarget({ work, difficulty: difficulty * 1e12, progress, age, days });
  return { work, blocks: path.blocks, grossRevenue: path.blocks * (subsidy + fee) * price,
    difficulty: path.difficulty / 1e12, retargets: path.retargets };
}

export function rebound({ work, efficiency, improvement, response, overhead }) {
  const original = work * efficiency * overhead * 24000;
  const fixed = original * (1 - improvement);
  const actual = fixed * (1 + response);
  return { original, fixed, actual, change: actual - original, rebound: original === fixed ? 0 : (actual - fixed) / (original - fixed) };
}

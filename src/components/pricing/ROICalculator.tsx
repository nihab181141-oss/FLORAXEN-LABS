import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Calculator } from 'lucide-react';
import { useCurrency, BDT_CONVERSION_RATE } from '@/context/CurrencyContext';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';

const HOURLY_RATE_BDT_MIN = 100;
const HOURLY_RATE_BDT_MAX = 5000;
const HOURLY_RATE_BDT_STEP = 50;
const HOURLY_RATE_BDT_DEFAULT = 500;

export default function ROICalculator() {
  const { currency, symbol } = useCurrency();
  const rate = BDT_CONVERSION_RATE[currency];

  const [employees, setEmployees] = useState(5);
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [hourlyRateBDT, setHourlyRateBDT] = useState(HOURLY_RATE_BDT_DEFAULT);

  const sliderMin = Math.max(1, Math.round(HOURLY_RATE_BDT_MIN * rate));
  const sliderMax = Math.round(HOURLY_RATE_BDT_MAX * rate);
  const sliderStep = Math.max(1, Math.round(HOURLY_RATE_BDT_STEP * rate));
  const hourlyRateDisplay = Math.round(hourlyRateBDT * rate);

  const handleHourlyRateChange = (displayValue: number) => {
    setHourlyRateBDT(Math.round(displayValue / rate));
  };

  const { hoursSaved, monthlySavings, yearlySavings } = useMemo(() => {
    const savedHoursWeekly = employees * hoursPerWeek * 0.7;
    const savedHoursMonthly = savedHoursWeekly * 4;
    const monthlyBDT = savedHoursMonthly * hourlyRateBDT;
    return {
      hoursSaved: Math.round(savedHoursMonthly),
      monthlySavings: Math.round(monthlyBDT * rate),
      yearlySavings: Math.round(monthlyBDT * 12 * rate),
    };
  }, [employees, hoursPerWeek, hourlyRateBDT, rate]);

  return (
    <section className="py-14 sm:py-20 bg-surface-secondary border-y border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3 [text-wrap:balance]">
            Calculate Your <span className="font-kage lowercase italic text-[#0284C7]">roi</span>
          </h2>
          <p className="text-sm sm:text-base text-body mb-6 leading-relaxed">
            See how much payroll budget and staff time your business loses each year to manual tasks — and reclaim with automation.
          </p>
          <div className="flex justify-center">
            <CurrencySwitcher />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Inputs */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white p-6 sm:p-8 rounded-3xl border border-sky-100 shadow-sm space-y-6 flex flex-col justify-center"
          >
            <div>
              <div className="flex justify-between mb-2">
                <label htmlFor="roi-employees" className="text-sm font-extrabold text-heading">
                  Number of Employees
                </label>
                <span className="font-sugo text-2xl font-black text-[#0284C7] tabular-nums">{employees}</span>
              </div>
              <input
                id="roi-employees"
                type="range"
                min="1"
                max="100"
                value={employees}
                onChange={(e) => setEmployees(Number(e.target.value))}
                className="w-full h-2 bg-sky-100 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label htmlFor="roi-hours" className="text-sm font-extrabold text-heading">
                  Repetitive Task Hours (Weekly / Staff)
                </label>
                <span className="font-sugo text-2xl font-black text-[#0284C7] tabular-nums">{hoursPerWeek}h</span>
              </div>
              <input
                id="roi-hours"
                type="range"
                min="1"
                max="40"
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                className="w-full h-2 bg-sky-100 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label htmlFor="roi-hourly-rate" className="text-sm font-extrabold text-heading">
                  Average Hourly Cost ({symbol})
                </label>
                <AnimatedPrice
                  currencyKey={`hourly-${currency}`}
                  value={
                    <span className="font-sugo text-2xl font-black text-[#0284C7] tabular-nums">
                      {symbol}
                      {hourlyRateDisplay.toLocaleString()}
                    </span>
                  }
                />
              </div>
              <input
                id="roi-hourly-rate"
                type="range"
                min={sliderMin}
                max={sliderMax}
                step={sliderStep}
                value={hourlyRateDisplay}
                onChange={(e) => handleHourlyRateChange(Number(e.target.value))}
                className="w-full h-2 bg-sky-100 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>
          </motion.div>

          {/* Outputs */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div className="min-w-0 bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] text-white p-5 sm:p-7 rounded-3xl shadow-md col-span-1 sm:col-span-2 relative overflow-hidden">
              <Calculator aria-hidden="true" className="absolute -right-3 -bottom-3 w-28 h-28 opacity-15" />
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-sky-100 mb-2">
                Estimated Yearly Savings
              </p>
              <div className="font-sugo text-4xl sm:text-6xl font-black tracking-tight tabular-nums leading-none break-words">
                <AnimatedPrice
                  currencyKey={`yearly-${currency}`}
                  value={
                    <>
                      {symbol}
                      {yearlySavings.toLocaleString()}
                    </>
                  }
                />
              </div>
            </div>

            <div className="min-w-0 bg-[#CEFB3D] text-[#000000] p-5 sm:p-6 rounded-3xl border border-lime-300 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] opacity-80 mb-1">Hours Saved / Mo</p>
              <div className="font-sugo text-3xl sm:text-4xl font-black tabular-nums leading-none">{hoursSaved.toLocaleString()}h</div>
            </div>

            <div className="min-w-0 bg-[#075985] text-white p-5 sm:p-6 rounded-3xl border border-sky-800/40 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-sky-200 mb-1">Monthly Savings</p>
              <div className="font-sugo text-3xl sm:text-4xl font-black tabular-nums leading-none text-[#CEFB3D] break-words">
                <AnimatedPrice
                  currencyKey={`monthly-${currency}`}
                  value={
                    <>
                      {symbol}
                      {monthlySavings.toLocaleString()}
                    </>
                  }
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Calculator } from 'lucide-react';
import { useCurrency, BDT_CONVERSION_RATE } from '@/context/CurrencyContext';
import CurrencySwitcher from '@/components/pricing/CurrencySwitcher';

// Base bounds for the hourly-rate slider, defined in BDT (the master unit).
// These are converted for display/editing in whichever currency is selected,
// so the underlying value stays mathematically consistent across currencies.
const HOURLY_RATE_BDT_MIN = 100;
const HOURLY_RATE_BDT_MAX = 5000;
const HOURLY_RATE_BDT_STEP = 50;
const HOURLY_RATE_BDT_DEFAULT = 500;

export default function ROICalculator() {
  const { currency, symbol } = useCurrency();
  const rate = BDT_CONVERSION_RATE[currency];

  const [employees, setEmployees] = useState(5);
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  // Single source of truth, always stored in BDT.
  const [hourlyRateBDT, setHourlyRateBDT] = useState(HOURLY_RATE_BDT_DEFAULT);

  // Converted slider bounds/value/step for the active currency.
  const sliderMin = Math.max(1, Math.round(HOURLY_RATE_BDT_MIN * rate));
  const sliderMax = Math.round(HOURLY_RATE_BDT_MAX * rate);
  const sliderStep = Math.max(1, Math.round(HOURLY_RATE_BDT_STEP * rate));
  const hourlyRateDisplay = Math.round(hourlyRateBDT * rate);

  const handleHourlyRateChange = (displayValue: number) => {
    // Convert the entered value (in the active currency) back to BDT so the
    // stored figure stays consistent no matter which currency was used to set it.
    setHourlyRateBDT(Math.round(displayValue / rate));
  };

  const { hoursSaved, monthlySavings, yearlySavings } = useMemo(() => {
    // Assuming AI can save 70% of repetitive task hours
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
    <section className="py-24 bg-surface-secondary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Calculate Your ROI
          </h2>
          <p className="text-lg text-body mb-8">
            See how much time and money AI automation can save your business.
          </p>
          <div className="flex justify-center">
            <CurrencySwitcher />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Inputs */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-surface p-8 rounded-3xl border border-border shadow-sm space-y-8"
          >
            <div>
              <div className="flex justify-between mb-2">
                <label htmlFor="roi-employees" className="font-semibold text-heading">Number of Employees</label>
                <span className="font-bold text-primary">{employees}</span>
              </div>
              <input
                id="roi-employees"
                type="range"
                min="1" max="100"
                value={employees}
                onChange={(e) => setEmployees(Number(e.target.value))}
                className="w-full h-2 bg-surface-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label htmlFor="roi-hours" className="font-semibold text-heading">Repetitive task hours (per week, per employee)</label>
                <span className="font-bold text-primary">{hoursPerWeek}h</span>
              </div>
              <input
                id="roi-hours"
                type="range"
                min="1" max="40"
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                className="w-full h-2 bg-surface-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label htmlFor="roi-hourly-rate" className="font-semibold text-heading">Average Hourly Cost ({symbol})</label>
                <motion.span
                  key={`hourly-${currency}`}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="font-bold text-primary"
                >
                  {symbol}{hourlyRateDisplay.toLocaleString()}
                </motion.span>
              </div>
              <input
                id="roi-hourly-rate"
                type="range"
                min={sliderMin} max={sliderMax} step={sliderStep}
                value={hourlyRateDisplay}
                onChange={(e) => handleHourlyRateChange(Number(e.target.value))}
                className="w-full h-2 bg-surface-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>
          </motion.div>

          {/* Outputs */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div className="bg-primary text-white p-8 rounded-3xl shadow-lg col-span-1 sm:col-span-2 relative overflow-hidden">
              <Calculator aria-hidden="true" className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10" />
              <p className="text-white/95 font-medium mb-2">Estimated Yearly Savings</p>
              <motion.div
                key={`yearly-${currency}`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="text-4xl sm:text-5xl font-bold tracking-tight"
              >
                {symbol}{yearlySavings.toLocaleString()}
              </motion.div>
            </div>

            <div className="bg-surface p-6 rounded-2xl border border-border">
              <p className="text-body font-medium mb-1">Hours Saved (Monthly)</p>
              <div className="text-2xl font-bold text-heading">{hoursSaved.toLocaleString()}h</div>
            </div>

            <div className="bg-surface p-6 rounded-2xl border border-border">
              <p className="text-body font-medium mb-1">Monthly Savings</p>
              <motion.div
                key={`monthly-${currency}`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="text-2xl font-bold text-heading"
              >
                {symbol}{monthlySavings.toLocaleString()}
              </motion.div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

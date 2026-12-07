import { motion } from 'motion/react';
import { Target, Eye } from 'lucide-react';

export default function MissionVision() {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
            className="bento-tile bg-sky-50/90 border border-sky-200/80 p-7 sm:p-9 flex flex-col items-center text-center"
          >
            <div className="w-12 h-12 bg-[#0284C7] text-white rounded-2xl flex items-center justify-center mb-5">
              <Target className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading leading-[0.95] mb-3">
              Our <span className="font-kage lowercase italic text-[#0284C7]">mission</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed max-w-md">
              Help businesses around the world leverage AI to save time, reduce costs, improve customer experiences, and unlock sustainable growth.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.06 }}
            className="bento-tile bg-[#075985] border border-sky-900 p-7 sm:p-9 text-white flex flex-col items-center text-center"
          >
            <div className="w-12 h-12 bg-[#CEFB3D] text-[#000000] rounded-2xl flex items-center justify-center mb-5">
              <Eye className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-white leading-[0.95] mb-3">
              Our <span className="font-kage lowercase italic text-[#CEFB3D]">vision</span>
            </h2>
            <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed max-w-md">
              Become one of the world&apos;s most trusted AI automation studios by delivering intelligent, scalable, and human-centered solutions.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

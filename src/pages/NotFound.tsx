import Seo from '@/components/Seo';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Home, MessageCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Seo
        title="404 - Page Not Found | Floraxen Labs"
        description="The page you're looking for doesn't exist or has been moved."
        path="/404"
        noindex
      />

      <div className="min-h-[80vh] flex items-center justify-center bg-surface pt-32 pb-24">
        <div className="max-w-xl mx-auto px-4 text-center">
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <h1 className="text-9xl font-black text-primary/20 mb-4 select-none">404</h1>
            <h2 className="text-3xl font-bold text-heading mb-4">Oops! Page Not Found</h2>
            <p className="text-lg text-body mb-8">
              The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-md hover:-translate-y-0.5"
              >
                <Home className="w-5 h-5" />
                Return Home
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface text-heading border border-border hover:border-primary/50 hover:text-primary px-8 py-4 rounded-full text-lg font-semibold transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                Contact Support
              </Link>
            </div>
          </motion.div>

        </div>
      </div>
    </>
  );
}

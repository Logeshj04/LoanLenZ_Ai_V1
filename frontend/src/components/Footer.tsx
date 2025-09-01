import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ExternalLink, TrendingUp } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gradient-to-b from-white to-slate-50 border-t border-slate-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-6"
        >
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="inline-flex items-center space-x-3"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tight">
              LoanLenz AI
            </span>
          </motion.div>

          {/* Description */}
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Empowering smarter financial decisions through cutting-edge AI technology. 
            Experience the future of loan eligibility checking with enterprise-grade security and precision.
          </p>

          {/* Divider */}
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent mx-auto" />

          {/* Attribution */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="inline-flex items-center space-x-2 text-slate-500 hover:text-slate-700 transition-colors group"
          >
            <span className="text-sm">Powered by</span>
            <motion.span 
              className="font-bold text-slate-700 group-hover:text-blue-600 transition-colors"
              whileHover={{ x: 2 }}
            >
              DataReveal AI
            </motion.span>
            <motion.div
              whileHover={{ rotate: 45 }}
              transition={{ duration: 0.3 }}
            >
              <ExternalLink size={14} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
            </motion.div>
          </motion.div>

          {/* Copyright */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="pt-6 border-t border-slate-200/50"
          >
            <div className="flex items-center justify-center space-x-1 text-sm text-slate-500">
              <span>© 2025 LoanLenz AI. Made with</span>
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Heart size={14} className="text-red-500 fill-current" />
              </motion.div>
              <span>for better financial decisions.</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
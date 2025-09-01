import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Zap, Shield, TrendingUp, Clock, Award } from 'lucide-react';

const Features: React.FC = () => {
  const features = [
    {
      icon: Brain,
      title: 'Smart AI Analysis',
      description: 'Advanced machine learning algorithms read and understand your documents with human-level comprehension',
      gradient: 'from-blue-500 to-cyan-500',
      delay: 0.1,
    },
    {
      icon: Zap,
      title: 'Fast & Accurate',
      description: 'Get instant results with enterprise-grade precision. Our AI processes documents in seconds, not hours',
      gradient: 'from-indigo-500 to-purple-500',
      delay: 0.2,
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Bank-level encryption ensures your sensitive financial documents remain completely confidential and secure',
      gradient: 'from-emerald-500 to-teal-500',
      delay: 0.3,
    },
    {
      icon: TrendingUp,
      title: 'Intelligent Insights',
      description: 'Receive detailed analysis and personalized recommendations to optimize your loan application',
      gradient: 'from-orange-500 to-red-500',
      delay: 0.4,
    },
    {
      icon: Clock,
      title: 'Real-Time Processing',
      description: 'Experience lightning-fast document analysis with live progress tracking and instant notifications',
      gradient: 'from-violet-500 to-pink-500',
      delay: 0.5,
    },
    {
      icon: Award,
      title: 'Enterprise Grade',
      description: 'Trusted by financial institutions worldwide with 99.9% uptime and enterprise-level support',
      gradient: 'from-amber-500 to-orange-500',
      delay: 0.6,
    },
  ];

  return (
    <section className="py-24 bg-gradient-to-b from-white to-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
            Why Choose{' '}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              LoanLenz AI
            </span>
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Experience the future of loan eligibility checking with our cutting-edge AI technology
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: feature.delay, duration: 0.8, ease: 'easeOut' }}
              whileHover={{ 
                y: -10,
                transition: { duration: 0.3 }
              }}
              className="group relative"
            >
              <div className="relative bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden">
                {/* Gradient Background on Hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-3xl`} />
                
                {/* Icon */}
                <motion.div
                  className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} mb-6 shadow-lg`}
                  whileHover={{ 
                    rotate: [0, -10, 10, 0],
                    scale: 1.1
                  }}
                  transition={{ duration: 0.5 }}
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </motion.div>

                {/* Content */}
                <h3 className="text-xl font-bold text-slate-900 mb-4 group-hover:text-slate-800 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-slate-600 leading-relaxed group-hover:text-slate-700 transition-colors">
                  {feature.description}
                </p>

                {/* Hover Border Effect */}
                <motion.div
                  className={`absolute inset-0 rounded-3xl border-2 border-transparent bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}
                  style={{ mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', maskComposite: 'xor' }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
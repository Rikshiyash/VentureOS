import React from 'react';
import { Star } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      quote: "VentureOS saved me at least 3 weeks of research. The market sizing was spot on, and the risk matrix highlighted things my own lawyer missed.",
      name: "Sarah Chen",
      role: "CEO",
      company: "Lumi AI",
      initials: "SC",
      color: "bg-blue-100 text-blue-700"
    },
    {
      quote: "I pasted a paragraph of my idea while on a train. By the time I arrived, I had a 5-slide deck that I literally presented to an angel investor the next day.",
      name: "Marcus Johnson",
      role: "Founder",
      company: "BuildFlow",
      initials: "MJ",
      color: "bg-purple-100 text-purple-700"
    },
    {
      quote: "The budget allocation slider and timeline estimates are scary accurate. It told me I needed $450k for an MVP, and my dev agency quoted $440k.",
      name: "Elena Rodriguez",
      role: "Co-Founder",
      company: "HealthSync",
      initials: "ER",
      color: "bg-orange-100 text-orange-700"
    }
  ];

  return (
    <section className="py-24 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Founders Love VentureOS
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testi, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-gray-100 p-8 hover:shadow-xl transition-shadow duration-300 flex flex-col h-full group">
              
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-[var(--color-venture-green)] text-[var(--color-venture-green)]" />
                ))}
              </div>

              <p className="text-gray-700 italic text-lg leading-relaxed mb-8 flex-1">
                "{testi.quote}"
              </p>

              <div className="flex items-center gap-4 pt-6 border-t border-gray-50">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${testi.color}`}>
                  {testi.initials}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 group-hover:text-[var(--color-venture-green)] transition-colors">{testi.name}</h4>
                  <p className="text-sm text-gray-500 font-medium">
                    {testi.role}, {testi.company}
                  </p>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

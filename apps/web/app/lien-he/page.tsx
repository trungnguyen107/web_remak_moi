import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import ContactForm from '../components/home/ContactForm';

export const metadata = {
  title: 'Liên hệ | Remak',
  description: 'Liên hệ với Remak Việt Nam để được tư vấn các giải pháp cách âm, cách nhiệt, bảo ôn.',
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl font-bold text-slate-900 font-heading mb-4">Liên hệ với Remak</h1>
          <p className="text-lg text-slate-600">
            Chúng tôi luôn sẵn sàng lắng nghe và tư vấn giải pháp tối ưu nhất cho công trình của bạn.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Thông tin liên hệ */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6 font-heading">Thông tin trụ sở</h2>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-green/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-brand-green" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">Văn phòng giao dịch</h3>
                    <p className="text-slate-600">Lô 10, KCN Lại Yên, Hoài Đức, Hà Nội</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-green/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-brand-green" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">Hotline tư vấn</h3>
                    <p className="text-slate-600">024.2282.2282 - 0938.936.696</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-green/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-brand-green" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">Email</h3>
                    <p className="text-slate-600">tuvankientruc@gmail.com</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-green/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6 text-brand-green" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">Giờ làm việc</h3>
                    <p className="text-slate-600">Thứ 2 - Thứ 7: 8:00 - 17:30</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Map (Placeholder) */}
            <div className="bg-slate-200 h-64 rounded-2xl overflow-hidden relative">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3723.926176316279!2d105.71715451536647!3d21.035544885994273!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3134544d67373f1d%3A0xc3194a02c0c7edb2!2sRemak%20Vietnam!5e0!3m2!1sen!2s!4v1689234512345!5m2!1sen!2s" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 grayscale contrast-125 opacity-90"
              ></iframe>
            </div>
          </div>

          {/* Form liên hệ */}
          <div>
            <ContactForm />
          </div>
        </div>
      </div>
    </main>
  );
}

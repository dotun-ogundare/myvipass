import { motion } from 'framer-motion'

const sectionVariant = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: 'easeOut' },
  },
}

export default function MyvipassAnimation() {
  return (
    <div className="w-full bg-[#f4f8ff] text-center overflow-hidden">
      {/* 1. Welcome */}
      <motion.section
        className="py-24 bg-gradient-to-br from-blue-500 to-blue-400 text-white"
        initial="hidden"
        animate="visible"
        variants={sectionVariant}
      >
        <h1 className="text-4xl font-semibold">Welcome to myvipass</h1>
        <p className="mt-3 text-lg opacity-90">www.myvipass.com</p>
      </motion.section>

      {/* 2. Create Invitation */}
      <motion.section
        className="py-20 flex flex-col md:flex-row items-center justify-center gap-16"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={sectionVariant}
      >
        {/* Card */}
        <motion.div
          className="bg-white p-6 rounded-xl shadow-md w-72 text-left"
          animate={{ scale: [0.95, 1] }}
          transition={{ duration: 0.6 }}
        >
          <p className="font-medium">
            Name: <span className="text-blue-600">John Doe</span>
          </p>
          <p>Date: 05/20/2024</p>
          <p>
            Access Code: <strong>ABC123</strong>
          </p>
        </motion.div>

        {/* Arrow */}
        <motion.div
          className="text-3xl text-blue-400"
          animate={{ x: [0, 20, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          →
        </motion.div>

        {/* QR Phone */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="w-32 h-40 bg-gray-100 flex items-center justify-center rounded">
            <span className="text-xs">QR CODE</span>
          </div>
        </div>
      </motion.section>

      {/* 3. QR Verification */}
      <motion.section
        className="py-20 flex items-center justify-center gap-12"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={sectionVariant}
      >
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="w-28 h-36 bg-gray-100 flex items-center justify-center rounded">
            QR
          </div>
        </div>

        <motion.div
          className="w-10 h-10 rounded-full border-4 border-green-400"
          animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 1.4 }}
        />

        <p className="text-lg font-medium">
          Guest presents QR code at the gate for verification.
        </p>
      </motion.section>

      {/* 4. Access Granted (Reused visual on left) */}
      <motion.section
        className="py-20 flex flex-col md:flex-row items-center justify-center gap-16"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={sectionVariant}
      >
        {/* Reused QR Visual */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="w-32 h-40 bg-gray-100 flex items-center justify-center rounded">
            QR VERIFIED
          </div>
        </div>

        {/* Arrow */}
        <motion.div
          className="text-3xl text-blue-400"
          animate={{ x: [0, 20, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          →
        </motion.div>

        {/* Gate */}
        <motion.div
          className="w-40 h-32 bg-gray-800 rounded-lg flex items-center justify-center"
          animate={{ scaleX: [0.9, 1] }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-green-400 font-semibold">ACCESS GRANTED</span>
        </motion.div>
      </motion.section>

      {/* 5. Log */}
      <motion.section
        className="py-16"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={sectionVariant}
      >
        <div className="mx-auto w-96 bg-white rounded-xl shadow-md p-4 text-left">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex justify-between py-2 border-b last:border-none"
            >
              <span>John Doe</span>
              <span className="text-green-500">Checked In</span>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  )
}

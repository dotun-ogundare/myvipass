import { Box, Container, Typography, Grid, Chip } from '@mui/material'
import {
  RocketLaunch,
  TuneRounded,
  Security,
  VerifiedUser,
  Cloud,
  Gavel,
} from '@mui/icons-material'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { useRef, useState, useEffect } from 'react'

const MotionBox = motion.create(Box)

// Color palette for infographics
const colors = {
  primaryBlue: '#2563EB',
  lightBlue: '#3B82F6',
  softBlue: '#DBEAFE',
  paleBlue: '#EFF6FF',
  successGreen: '#10B981',
  lightGreen: '#D1FAE5',
  white: '#FFFFFF',
  darkText: '#1E293B',
  grayText: '#64748B',
  borderGray: '#E2E8F0',
}

// ============================================
// FIRST VALUE PROP INFOGRAPHIC - Dashboard & Multi-location
// ============================================

// Slide 1: Unified Dashboard Infographic
const DashboardInfographic = () => (
  <Box sx={{ position: 'absolute', inset: 0, p: 3 }}>
    {/* Dashboard Container */}
    <Box
      sx={{
        width: '100%',
        height: '100%',
        bgcolor: colors.white,
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header Bar */}
      <Box
        sx={{
          height: 40,
          bgcolor: colors.primaryBlue,
          display: 'flex',
          alignItems: 'center',
          px: 2,
          gap: 1,
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.5)',
          }}
        />
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.5)',
          }}
        />
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.5)',
          }}
        />
        <Typography
          sx={{
            ml: 2,
            color: colors.white,
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          myvipass Dashboard
        </Typography>
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', p: 2, gap: 2 }}>
        {/* Sidebar */}
        <Box
          sx={{ width: 80, display: 'flex', flexDirection: 'column', gap: 1 }}
        >
          {['Passes', 'Verify', 'Logs'].map((item, i) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
            >
              <Box
                sx={{
                  py: 1,
                  px: 1.5,
                  borderRadius: 1.5,
                  bgcolor: i === 0 ? colors.softBlue : 'transparent',
                  border: '1px solid',
                  borderColor: i === 0 ? colors.primaryBlue : colors.borderGray,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <Box
                  sx={{
                    width: 16,
                    height: 16,
                    borderRadius: 0.5,
                    bgcolor: i === 0 ? colors.primaryBlue : colors.borderGray,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: '0.6rem',
                    fontWeight: 500,
                    color: i === 0 ? colors.primaryBlue : colors.grayText,
                  }}
                >
                  {item}
                </Typography>
              </Box>
            </motion.div>
          ))}
        </Box>

        {/* Main Panel */}
        <Box
          sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}
        >
          {/* Stats Row */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            {[
              {
                label: 'Active Passes',
                value: '24',
                color: colors.primaryBlue,
              },
              {
                label: 'Verified Today',
                value: '128',
                color: colors.successGreen,
              },
              { label: 'Access Logs', value: '1.2k', color: colors.lightBlue },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.15, duration: 0.4 }}
                style={{ flex: 1 }}
              >
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: colors.paleBlue,
                    border: '1px solid',
                    borderColor: colors.softBlue,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '1rem',
                      fontWeight: 700,
                      color: stat.color,
                    }}
                  >
                    {stat.value}
                  </Typography>
                  <Typography
                    sx={{ fontSize: '0.5rem', color: colors.grayText }}
                  >
                    {stat.label}
                  </Typography>
                </Box>
              </motion.div>
            ))}
          </Box>

          {/* QR Verification Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            <Box
              sx={{
                flex: 1,
                borderRadius: 2,
                border: '2px dashed',
                borderColor: colors.softBlue,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                p: 2,
                bgcolor: 'rgba(37, 99, 235, 0.02)',
              }}
            >
              {/* QR Code Icon */}
              <Box sx={{ textAlign: 'center' }}>
                <svg width="50" height="50" viewBox="0 0 50 50">
                  <rect
                    x="5"
                    y="5"
                    width="15"
                    height="15"
                    fill={colors.primaryBlue}
                    rx="2"
                  />
                  <rect
                    x="30"
                    y="5"
                    width="15"
                    height="15"
                    fill={colors.primaryBlue}
                    rx="2"
                  />
                  <rect
                    x="5"
                    y="30"
                    width="15"
                    height="15"
                    fill={colors.primaryBlue}
                    rx="2"
                  />
                  <rect
                    x="30"
                    y="30"
                    width="6"
                    height="6"
                    fill={colors.lightBlue}
                  />
                  <rect
                    x="39"
                    y="30"
                    width="6"
                    height="6"
                    fill={colors.lightBlue}
                  />
                  <rect
                    x="30"
                    y="39"
                    width="6"
                    height="6"
                    fill={colors.lightBlue}
                  />
                  <rect
                    x="39"
                    y="39"
                    width="6"
                    height="6"
                    fill={colors.lightBlue}
                  />
                  <rect
                    x="10"
                    y="10"
                    width="5"
                    height="5"
                    fill={colors.white}
                  />
                  <rect
                    x="35"
                    y="10"
                    width="5"
                    height="5"
                    fill={colors.white}
                  />
                  <rect
                    x="10"
                    y="35"
                    width="5"
                    height="5"
                    fill={colors.white}
                  />
                </svg>
                <Typography
                  sx={{ fontSize: '0.5rem', color: colors.grayText, mt: 0.5 }}
                >
                  Scan to Verify
                </Typography>
              </Box>

              {/* Arrow */}
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <path
                    d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z"
                    fill={colors.successGreen}
                  />
                </svg>
              </motion.div>

              {/* Success Badge */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.2, type: 'spring', stiffness: 200 }}
              >
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: '50%',
                    bgcolor: colors.lightGreen,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24">
                    <motion.path
                      d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
                      fill={colors.successGreen}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 1.4, duration: 0.5 }}
                    />
                  </svg>
                </Box>
              </motion.div>
            </Box>
          </motion.div>

          {/* Recent Activity */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {[1, 2].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.5 + i * 0.1, duration: 0.3 }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    p: 0.75,
                    borderRadius: 1,
                    bgcolor: colors.paleBlue,
                  }}
                >
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: colors.successGreen,
                    }}
                  />
                  <Box
                    sx={{
                      flex: 1,
                      height: 6,
                      bgcolor: colors.softBlue,
                      borderRadius: 0.5,
                    }}
                  />
                  <Typography
                    sx={{ fontSize: '0.45rem', color: colors.grayText }}
                  >
                    Just now
                  </Typography>
                </Box>
              </motion.div>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  </Box>
)

// Slide 2: Multi-location Control Infographic
const MultiLocationInfographic = () => (
  <Box sx={{ position: 'absolute', inset: 0, p: 3 }}>
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      {/* Central Dashboard Hub */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        <Box
          sx={{
            width: 100,
            height: 70,
            bgcolor: colors.white,
            borderRadius: 2,
            boxShadow: '0 8px 30px rgba(37, 99, 235, 0.2)',
            border: '2px solid',
            borderColor: colors.primaryBlue,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              height: 14,
              bgcolor: colors.primaryBlue,
              display: 'flex',
              alignItems: 'center',
              px: 1,
              gap: 0.5,
            }}
          >
            <Box
              sx={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                bgcolor: 'rgba(255,255,255,0.6)',
              }}
            />
            <Box
              sx={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                bgcolor: 'rgba(255,255,255,0.6)',
              }}
            />
          </Box>
          <Box
            sx={{
              flex: 1,
              p: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Box
                sx={{
                  flex: 1,
                  height: 8,
                  bgcolor: colors.softBlue,
                  borderRadius: 0.5,
                }}
              />
              <Box
                sx={{
                  flex: 1,
                  height: 8,
                  bgcolor: colors.lightGreen,
                  borderRadius: 0.5,
                }}
              />
            </Box>
            <Box
              sx={{
                height: 6,
                bgcolor: colors.paleBlue,
                borderRadius: 0.5,
                width: '70%',
              }}
            />
          </Box>
        </Box>
      </motion.div>

      <Typography
        sx={{ fontSize: '0.65rem', fontWeight: 600, color: colors.primaryBlue }}
      >
        Central Dashboard
      </Typography>

      {/* Connection Lines */}
      <svg width="280" height="40" style={{ marginTop: -8, marginBottom: -8 }}>
        <defs>
          <linearGradient id="lineGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop
              offset="0%"
              stopColor={colors.primaryBlue}
              stopOpacity="0.3"
            />
            <stop offset="50%" stopColor={colors.primaryBlue} stopOpacity="1" />
            <stop
              offset="100%"
              stopColor={colors.primaryBlue}
              stopOpacity="0.3"
            />
          </linearGradient>
        </defs>
        {/* Left line */}
        <motion.path
          d="M140 0 L40 40"
          stroke="url(#lineGrad1)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="4 2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        />
        {/* Center line */}
        <motion.path
          d="M140 0 L140 40"
          stroke="url(#lineGrad1)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="4 2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        />
        {/* Right line */}
        <motion.path
          d="M140 0 L240 40"
          stroke="url(#lineGrad1)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="4 2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        />
      </svg>

      {/* Location Cards */}
      <Box sx={{ display: 'flex', gap: 2 }}>
        {[
          { name: 'HQ Office', visitors: '45', status: 'active' },
          { name: 'Branch A', visitors: '28', status: 'active' },
          { name: 'Branch B', visitors: '12', status: 'active' },
        ].map((loc, i) => (
          <motion.div
            key={loc.name}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + i * 0.15, duration: 0.4 }}
          >
            <Box
              sx={{
                width: 75,
                p: 1.5,
                bgcolor: colors.white,
                borderRadius: 2,
                boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                border: '1px solid',
                borderColor: colors.borderGray,
                textAlign: 'center',
              }}
            >
              {/* Building Icon */}
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1.5,
                  bgcolor: colors.paleBlue,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1,
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"
                    fill={colors.primaryBlue}
                  />
                </svg>
              </Box>
              <Typography
                sx={{
                  fontSize: '0.55rem',
                  fontWeight: 600,
                  color: colors.darkText,
                  mb: 0.5,
                }}
              >
                {loc.name}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.5,
                }}
              >
                <Box
                  sx={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    bgcolor: colors.successGreen,
                  }}
                />
                <Typography sx={{ fontSize: '0.5rem', color: colors.grayText }}>
                  {loc.visitors} active
                </Typography>
              </Box>
            </Box>
          </motion.div>
        ))}
      </Box>

      {/* Security Shield */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.4, duration: 0.4 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path
              d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
              fill={colors.successGreen}
            />
          </svg>
          <Typography
            sx={{
              fontSize: '0.55rem',
              color: colors.successGreen,
              fontWeight: 600,
            }}
          >
            All Locations Secured
          </Typography>
        </Box>
      </motion.div>
    </Box>
  </Box>
)

// First Value Prop Animated Infographic Container
const FirstValueInfographic = () => {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 2)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Box
      sx={{
        width: '100%',
        aspectRatio: '4/3',
        borderRadius: 4,
        overflow: 'hidden',
        position: 'relative',
        background: `linear-gradient(135deg, ${colors.paleBlue} 0%, ${colors.softBlue} 100%)`,
        border: '1px solid',
        borderColor: colors.borderGray,
      }}
    >
      <AnimatePresence mode="wait">
        {currentSlide === 0 ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <DashboardInfographic />
          </motion.div>
        ) : (
          <motion.div
            key="multilocation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <MultiLocationInfographic />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide Indicators */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 1,
          zIndex: 10,
        }}
      >
        {[0, 1].map((i) => (
          <Box
            key={i}
            sx={{
              width: currentSlide === i ? 20 : 8,
              height: 8,
              borderRadius: 4,
              bgcolor:
                currentSlide === i
                  ? colors.primaryBlue
                  : 'rgba(37, 99, 235, 0.3)',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </Box>
    </Box>
  )
}

// ============================================
// SECOND VALUE PROP INFOGRAPHIC - Policy Control & Pricing
// ============================================

// Slide 1: Policy Dashboard with Who, When, How
const PolicyDashboardInfographic = () => (
  <Box sx={{ position: 'absolute', inset: 0, p: 3 }}>
    <Box
      sx={{
        width: '100%',
        height: '100%',
        bgcolor: colors.white,
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          height: 36,
          bgcolor: colors.paleBlue,
          borderBottom: '1px solid',
          borderColor: colors.borderGray,
          display: 'flex',
          alignItems: 'center',
          px: 2,
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path
              d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"
              fill={colors.primaryBlue}
            />
          </svg>
          <Typography
            sx={{
              fontSize: '0.65rem',
              fontWeight: 600,
              color: colors.darkText,
            }}
          >
            Access Policy Configuration
          </Typography>
        </Box>
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: colors.successGreen,
              }}
            />
            <Typography sx={{ fontSize: '0.5rem', color: colors.successGreen }}>
              Live
            </Typography>
          </Box>
        </motion.div>
      </Box>

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        {/* Central Policy Block */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              bgcolor: colors.softBlue,
              border: '2px solid',
              borderColor: colors.primaryBlue,
              textAlign: 'center',
              mb: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.6rem',
                fontWeight: 600,
                color: colors.primaryBlue,
              }}
            >
              Policy Rules Engine
            </Typography>
          </Box>
        </motion.div>

        {/* Three Dimensions: Who, When, How */}
        <Box sx={{ display: 'flex', gap: 1.5, flex: 1 }}>
          {/* WHO Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            style={{ flex: 1 }}
          >
            <Box
              sx={{
                height: '100%',
                p: 1.5,
                borderRadius: 2,
                bgcolor: colors.paleBlue,
                border: '1px solid',
                borderColor: colors.borderGray,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: '0.55rem',
                  fontWeight: 700,
                  color: colors.primaryBlue,
                  textAlign: 'center',
                }}
              >
                WHO
              </Typography>
              {/* Toggle switches */}
              {['Employees', 'Visitors', 'Contractors'].map((label, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1, duration: 0.3 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Typography
                      sx={{ fontSize: '0.45rem', color: colors.grayText }}
                    >
                      {label}
                    </Typography>
                    <Box
                      sx={{
                        width: 22,
                        height: 12,
                        borderRadius: 6,
                        bgcolor:
                          i < 2 ? colors.successGreen : colors.borderGray,
                        position: 'relative',
                        transition: 'all 0.3s',
                      }}
                    >
                      <motion.div
                        animate={{ x: i < 2 ? 10 : 0 }}
                        style={{
                          position: 'absolute',
                          top: 2,
                          left: 2,
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: colors.white,
                        }}
                      />
                    </Box>
                  </Box>
                </motion.div>
              ))}
            </Box>
          </motion.div>

          {/* WHEN Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            style={{ flex: 1 }}
          >
            <Box
              sx={{
                height: '100%',
                p: 1.5,
                borderRadius: 2,
                bgcolor: colors.paleBlue,
                border: '1px solid',
                borderColor: colors.borderGray,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: '0.55rem',
                  fontWeight: 700,
                  color: colors.primaryBlue,
                  textAlign: 'center',
                }}
              >
                WHEN
              </Typography>
              {/* Time Range Slider */}
              <Box sx={{ mt: 0.5 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    mb: 0.5,
                  }}
                >
                  <Typography
                    sx={{ fontSize: '0.4rem', color: colors.grayText }}
                  >
                    6AM
                  </Typography>
                  <Typography
                    sx={{ fontSize: '0.4rem', color: colors.grayText }}
                  >
                    10PM
                  </Typography>
                </Box>
                <Box
                  sx={{
                    height: 6,
                    bgcolor: colors.borderGray,
                    borderRadius: 3,
                    position: 'relative',
                  }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '70%' }}
                    transition={{ delay: 0.7, duration: 0.5 }}
                    style={{
                      position: 'absolute',
                      left: '15%',
                      top: 0,
                      height: '100%',
                      backgroundColor: colors.primaryBlue,
                      borderRadius: 3,
                    }}
                  />
                </Box>
              </Box>
              {/* Days */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 0.25,
                  justifyContent: 'center',
                  mt: 0.5,
                }}
              >
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                  <motion.div
                    key={`${day}-${i}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.8 + i * 0.05, type: 'spring' }}
                  >
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: 0.5,
                        bgcolor: i < 5 ? colors.primaryBlue : colors.borderGray,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '0.35rem',
                          color: i < 5 ? colors.white : colors.grayText,
                        }}
                      >
                        {day}
                      </Typography>
                    </Box>
                  </motion.div>
                ))}
              </Box>
            </Box>
          </motion.div>

          {/* HOW Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            style={{ flex: 1 }}
          >
            <Box
              sx={{
                height: '100%',
                p: 1.5,
                borderRadius: 2,
                bgcolor: colors.paleBlue,
                border: '1px solid',
                borderColor: colors.borderGray,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: '0.55rem',
                  fontWeight: 700,
                  color: colors.primaryBlue,
                  textAlign: 'center',
                }}
              >
                HOW
              </Typography>
              {/* Logic blocks */}
              {[
                { icon: 'QR', active: true },
                { icon: 'ID', active: true },
                { icon: 'PIN', active: false },
              ].map((method, i) => (
                <motion.div
                  key={method.icon}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.1, duration: 0.3 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      p: 0.5,
                      borderRadius: 1,
                      bgcolor: method.active
                        ? colors.lightGreen
                        : 'transparent',
                      border: '1px solid',
                      borderColor: method.active
                        ? colors.successGreen
                        : colors.borderGray,
                    }}
                  >
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: 0.5,
                        bgcolor: method.active
                          ? colors.successGreen
                          : colors.borderGray,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '0.35rem',
                          color: colors.white,
                          fontWeight: 600,
                        }}
                      >
                        {method.icon}
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: '0.4rem',
                        color: method.active
                          ? colors.successGreen
                          : colors.grayText,
                      }}
                    >
                      {method.active ? 'Enabled' : 'Disabled'}
                    </Typography>
                  </Box>
                </motion.div>
              ))}
            </Box>
          </motion.div>
        </Box>

        {/* Flow lines connecting to bottom */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.4 }}
        >
          <Box
            sx={{
              p: 1,
              borderRadius: 1.5,
              bgcolor: colors.lightGreen,
              border: '1px solid',
              borderColor: colors.successGreen,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24">
              <path
                d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
                fill={colors.successGreen}
              />
            </svg>
            <Typography
              sx={{
                fontSize: '0.5rem',
                fontWeight: 600,
                color: colors.successGreen,
              }}
            >
              Policy Active • Real-time Enforcement
            </Typography>
          </Box>
        </motion.div>
      </Box>
    </Box>
  </Box>
)

// Slide 2: Usage-Based Pricing Flow
const UsagePricingInfographic = () => (
  <Box sx={{ position: 'absolute', inset: 0, p: 3 }}>
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      {/* Title */}
      <Typography
        sx={{
          fontSize: '0.65rem',
          fontWeight: 600,
          color: colors.darkText,
          mb: 1,
        }}
      >
        Scale as You Grow
      </Typography>

      {/* Main Flow: Free Trial → Usage Meter → Scaling → Capacity */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          width: '100%',
          justifyContent: 'center',
        }}
      >
        {/* Step 1: Free Trial */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <Box sx={{ textAlign: 'center', width: 65 }}>
            <Box
              sx={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                bgcolor: colors.paleBlue,
                border: '3px solid',
                borderColor: colors.softBlue,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1,
                position: 'relative',
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path
                  d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
                  fill={colors.primaryBlue}
                />
              </svg>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}
                style={{
                  position: 'absolute',
                  inset: -4,
                  borderRadius: '50%',
                  border: `2px solid ${colors.primaryBlue}`,
                  opacity: 0.3,
                }}
              />
            </Box>
            <Typography
              sx={{
                fontSize: '0.5rem',
                fontWeight: 600,
                color: colors.primaryBlue,
              }}
            >
              Free Trial
            </Typography>
            <Typography sx={{ fontSize: '0.4rem', color: colors.grayText }}>
              Start free
            </Typography>
          </Box>
        </motion.div>

        {/* Arrow 1 */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.4, duration: 0.3 }}
        >
          <svg width="24" height="12">
            <defs>
              <linearGradient id="arrowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={colors.softBlue} />
                <stop offset="100%" stopColor={colors.primaryBlue} />
              </linearGradient>
            </defs>
            <path
              d="M0 6 L18 6 M14 2 L20 6 L14 10"
              stroke="url(#arrowGrad)"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </motion.div>

        {/* Step 2: Usage Meter */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <Box sx={{ textAlign: 'center', width: 65 }}>
            <Box
              sx={{
                width: 50,
                height: 50,
                borderRadius: 2,
                bgcolor: colors.white,
                border: '2px solid',
                borderColor: colors.borderGray,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Progress Ring */}
              <svg width="36" height="36" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke={colors.softBlue}
                  strokeWidth="4"
                />
                <motion.circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke={colors.primaryBlue}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="88"
                  initial={{ strokeDashoffset: 88 }}
                  animate={{ strokeDashoffset: 35 }}
                  transition={{ delay: 0.8, duration: 1, ease: 'easeOut' }}
                  style={{
                    transform: 'rotate(-90deg)',
                    transformOrigin: '50% 50%',
                  }}
                />
                <text
                  x="18"
                  y="20"
                  textAnchor="middle"
                  fontSize="8"
                  fill={colors.darkText}
                  fontWeight="600"
                >
                  60%
                </text>
              </svg>
            </Box>
            <Typography
              sx={{
                fontSize: '0.5rem',
                fontWeight: 600,
                color: colors.primaryBlue,
              }}
            >
              Usage Meter
            </Typography>
            <Typography sx={{ fontSize: '0.4rem', color: colors.grayText }}>
              Pay as you use
            </Typography>
          </Box>
        </motion.div>

        {/* Arrow 2 */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.7, duration: 0.3 }}
        >
          <svg width="24" height="12">
            <path
              d="M0 6 L18 6 M14 2 L20 6 L14 10"
              stroke="url(#arrowGrad)"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </motion.div>

        {/* Step 3: Scaling Curve */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, duration: 0.4 }}
        >
          <Box sx={{ textAlign: 'center', width: 65 }}>
            <Box
              sx={{
                width: 50,
                height: 50,
                borderRadius: 2,
                bgcolor: colors.white,
                border: '2px solid',
                borderColor: colors.borderGray,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1,
                overflow: 'hidden',
              }}
            >
              <svg width="40" height="32" viewBox="0 0 40 32">
                <defs>
                  <linearGradient
                    id="curveGrad"
                    x1="0%"
                    y1="100%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor={colors.softBlue} />
                    <stop offset="100%" stopColor={colors.successGreen} />
                  </linearGradient>
                </defs>
                {/* Grid lines */}
                <line
                  x1="5"
                  y1="28"
                  x2="35"
                  y2="28"
                  stroke={colors.borderGray}
                  strokeWidth="1"
                />
                <line
                  x1="5"
                  y1="4"
                  x2="5"
                  y2="28"
                  stroke={colors.borderGray}
                  strokeWidth="1"
                />
                {/* Smooth growth curve */}
                <motion.path
                  d="M5 26 Q15 24, 20 18 T35 6"
                  fill="none"
                  stroke="url(#curveGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 1.1, duration: 1, ease: 'easeOut' }}
                />
                {/* Data points */}
                <motion.circle
                  cx="35"
                  cy="6"
                  r="3"
                  fill={colors.successGreen}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 2, type: 'spring' }}
                />
              </svg>
            </Box>
            <Typography
              sx={{
                fontSize: '0.5rem',
                fontWeight: 600,
                color: colors.primaryBlue,
              }}
            >
              Smooth Scale
            </Typography>
            <Typography sx={{ fontSize: '0.4rem', color: colors.grayText }}>
              No hard limits
            </Typography>
          </Box>
        </motion.div>

        {/* Arrow 3 */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 1, duration: 0.3 }}
        >
          <svg width="24" height="12">
            <path
              d="M0 6 L18 6 M14 2 L20 6 L14 10"
              stroke="url(#arrowGrad)"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </motion.div>

        {/* Step 4: Expanded Capacity */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.1, duration: 0.4 }}
        >
          <Box sx={{ textAlign: 'center', width: 65 }}>
            <Box
              sx={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                bgcolor: colors.lightGreen,
                border: '3px solid',
                borderColor: colors.successGreen,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1,
              }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24">
                  <path
                    d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z"
                    fill={colors.successGreen}
                  />
                </svg>
              </motion.div>
            </Box>
            <Typography
              sx={{
                fontSize: '0.5rem',
                fontWeight: 600,
                color: colors.successGreen,
              }}
            >
              Unlimited
            </Typography>
            <Typography sx={{ fontSize: '0.4rem', color: colors.grayText }}>
              Grow freely
            </Typography>
          </Box>
        </motion.div>
      </Box>

      {/* Bottom: Transparency message */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.4 }}
      >
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            mt: 2,
            justifyContent: 'center',
          }}
        >
          {[
            { label: 'Transparent', icon: '◎' },
            { label: 'Predictable', icon: '≡' },
            { label: 'Scalable', icon: '↗' },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6 + i * 0.1, duration: 0.3 }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box
                  sx={{
                    width: 16,
                    height: 16,
                    borderRadius: 0.5,
                    bgcolor: colors.paleBlue,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography
                    sx={{ fontSize: '0.5rem', color: colors.primaryBlue }}
                  >
                    {item.icon}
                  </Typography>
                </Box>
                <Typography
                  sx={{ fontSize: '0.45rem', color: colors.grayText }}
                >
                  {item.label}
                </Typography>
              </Box>
            </motion.div>
          ))}
        </Box>
      </motion.div>
    </Box>
  </Box>
)

// Second Value Prop Animated Infographic Container
const SecondValueInfographic = () => {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 2)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Box
      sx={{
        width: '100%',
        aspectRatio: '4/3',
        borderRadius: 4,
        overflow: 'hidden',
        position: 'relative',
        background: `linear-gradient(135deg, ${colors.paleBlue} 0%, ${colors.softBlue} 100%)`,
        border: '1px solid',
        borderColor: colors.borderGray,
      }}
    >
      <AnimatePresence mode="wait">
        {currentSlide === 0 ? (
          <motion.div
            key="policy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <PolicyDashboardInfographic />
          </motion.div>
        ) : (
          <motion.div
            key="pricing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <UsagePricingInfographic />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide Indicators */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 1,
          zIndex: 10,
        }}
      >
        {[0, 1].map((i) => (
          <Box
            key={i}
            sx={{
              width: currentSlide === i ? 20 : 8,
              height: 8,
              borderRadius: 4,
              bgcolor:
                currentSlide === i
                  ? colors.primaryBlue
                  : 'rgba(37, 99, 235, 0.3)',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </Box>
    </Box>
  )
}

const valueProps = [
  {
    icon: <RocketLaunch sx={{ fontSize: 32 }} />,
    title: 'Easy to Deploy, Easy to Use',
    description:
      'Issue passes, verify entries, and check logs from one dashboard—no friction, no hardware investment.',
    subTitle: 'Multi-Domain Management',
    subDescription: 'Secure multiple locations with a centralized control.',
  },
  {
    icon: <TuneRounded sx={{ fontSize: 32 }} />,
    title: 'Highly Flexible, Self-Configurable',
    description:
      'Define who gets access, when, and how—with full policy control.',
    subTitle: 'Innovative Pricing Model',
    subDescription:
      'Usage-based pricing with a free trial and easy scalability.',
  },
]

const securityBadges = [
  { icon: <Security sx={{ fontSize: 18 }} />, label: 'Enterprise Security' },
  { icon: <VerifiedUser sx={{ fontSize: 18 }} />, label: 'GDPR Compliant' },
  { icon: <Gavel sx={{ fontSize: 18 }} />, label: 'CCPA Compliant' },
  { icon: <Cloud sx={{ fontSize: 18 }} />, label: 'Cloud or On-Prem' },
]

interface ValueRowProps {
  value: (typeof valueProps)[0]
  index: number
  reversed?: boolean
}

function ValueRow({ value, index, reversed = false }: ValueRowProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  const textContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        height: '100%',
      }}
    >
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'primary.main',
          color: 'white',
          mb: 3,
          boxShadow: '0 8px 24px rgba(37, 99, 235, 0.25)',
        }}
      >
        {value.icon}
      </Box>
      <Typography
        variant="h3"
        sx={{
          mb: 2,
          fontWeight: 700,
          color: 'secondary.main',
        }}
      >
        {value.title}
      </Typography>
      <Typography
        variant="body1"
        sx={{
          color: 'text.secondary',
          fontSize: '1.125rem',
          lineHeight: 1.8,
          maxWidth: 480,
          mb: value.subTitle ? 3 : 0,
        }}
      >
        {value.description}
      </Typography>
      {value.subTitle && (
        <>
          <Typography
            variant="h5"
            sx={{
              mb: 1,
              fontWeight: 600,
              color: 'secondary.main',
            }}
          >
            {value.subTitle}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              fontSize: '1rem',
              lineHeight: 1.7,
              maxWidth: 480,
            }}
          >
            {value.subDescription}
          </Typography>
        </>
      )}
    </Box>
  )

  const infographicPlaceholder = (
    <Box
      sx={{
        width: '100%',
        aspectRatio: '4/3',
        borderRadius: 4,
        overflow: 'hidden',
        position: 'relative',
        bgcolor: 'grey.100',
        background: `linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)`,
        border: '1px solid',
        borderColor: 'grey.200',
      }}
    >
      {/* Decorative elements */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        {/* Icon circle */}
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
            color: 'primary.main',
          }}
        >
          {value.icon}
        </Box>

        {/* Decorative lines */}
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              width: 120,
              height: 8,
              bgcolor: 'white',
              borderRadius: 1,
              opacity: 0.8,
            }}
          />
          <Box
            sx={{
              width: 80,
              height: 8,
              bgcolor: 'white',
              borderRadius: 1,
              opacity: 0.6,
            }}
          />
        </Box>
      </Box>

      {/* Corner decoration */}
      <Box
        sx={{
          position: 'absolute',
          top: -40,
          right: -40,
          width: 120,
          height: 120,
          borderRadius: '50%',
          bgcolor: 'primary.main',
          opacity: 0.05,
        }}
      />
    </Box>
  )

  return (
    <MotionBox
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.6, delay: 0.1 }}
    >
      <Grid
        container
        spacing={{ xs: 4, md: 8 }}
        alignItems="center"
        direction={reversed ? 'row-reverse' : 'row'}
        sx={{ mb: { xs: 8, md: 12 } }}
      >
        <Grid size={{ xs: 12, md: 6 }}>{textContent}</Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          {index === 0 ? (
            <FirstValueInfographic />
          ) : index === 1 ? (
            <SecondValueInfographic />
          ) : (
            infographicPlaceholder
          )}
        </Grid>
      </Grid>
    </MotionBox>
  )
}

export default function CoreValueSection() {
  const headerRef = useRef(null)
  const headerInView = useInView(headerRef, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      id="features"
      sx={{
        py: { xs: 10, md: 16 },
        bgcolor: 'background.default',
      }}
    >
      <Container maxWidth="lg">
        {/* Section Header */}
        <MotionBox
          ref={headerRef}
          initial={{ opacity: 0, y: 30 }}
          animate={headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          sx={{ textAlign: 'center', mb: { xs: 8, md: 12 } }}
        >
          <Typography
            variant="overline"
            sx={{
              color: 'primary.main',
              fontWeight: 600,
              letterSpacing: 2,
              mb: 2,
              display: 'block',
            }}
          >
            Why Choose Us
          </Typography>
          <Typography
            variant="h2"
            sx={{
              mb: 3,
              fontWeight: 700,
              color: 'secondary.main',
            }}
          >
            Trusted globally for efficiency and ease of use
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              fontSize: '1.125rem',
              maxWidth: 640,
              mx: 'auto',
            }}
          >
            Our platform is designed to simplify access management while
            providing enterprise-grade security and flexibility.
          </Typography>
        </MotionBox>

        {/* Value Propositions */}
        {valueProps.map((value, index) => (
          <ValueRow
            key={value.title}
            value={value}
            index={index}
            reversed={index % 2 === 1}
          />
        ))}

        {/* Security Compliance Strip */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          sx={{
            mt: { xs: 4, md: 6 },
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            bgcolor: 'grey.50',
            border: '1px solid',
            borderColor: 'grey.200',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: { xs: 2, md: 2 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: 'center',
              justifyContent: 'center',
              gap: { xs: 2, md: 4 },
              width: '100%',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: 'text.secondary',
              }}
            >
              <Security sx={{ fontSize: 20, color: 'primary.main' }} />
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: 'text.primary' }}
              >
                Your Data Stays Secure:
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 1.5,
              }}
            >
              {securityBadges.map((badge) => (
                <Chip
                  key={badge.label}
                  icon={badge.icon}
                  label={badge.label}
                  size="small"
                  sx={{
                    bgcolor: 'white',
                    border: '1px solid',
                    borderColor: 'grey.200',
                    fontWeight: 500,
                    fontSize: '0.8rem',
                    '& .MuiChip-icon': {
                      color: 'primary.main',
                    },
                    '&:hover': {
                      bgcolor: 'primary.main',
                      color: 'white',
                      borderColor: 'primary.main',
                      '& .MuiChip-icon': {
                        color: 'white',
                      },
                    },
                    transition: 'all 0.2s ease',
                  }}
                />
              ))}
            </Box>
          </Box>
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              textAlign: 'center',
              fontStyle: 'italic',
              maxWidth: 600,
            }}
          >
            Deploy our solution on your own servers to keep everything private
            or use our secure cloud
          </Typography>
        </MotionBox>
      </Container>
    </Box>
  )
}

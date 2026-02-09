import { Box, Typography } from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'

const MotionBox = motion.create(Box)
const MotionTypography = motion.create(Typography)

// Modern SaaS color palette
const colors = {
  primaryBlue: '#4F7DF3',
  lightBlue: '#6B8FF7',
  softBlue: '#A3BFFA',
  paleBlue: '#E0E7FF',
  veryPaleBlue: '#F0F4FF',
  skyBlue: '#DBEAFE',
  accentGreen: '#22C55E',
  lightGreen: '#4ADE80',
  paleGreen: '#DCFCE7',
  darkGray: '#1E293B',
  mediumGray: '#64748B',
  lightGray: '#94A3B8',
  paleGray: '#F1F5F9',
  borderGray: '#E2E8F0',
  white: '#FFFFFF',
  skinTone: '#FECCA8',
  skinToneLight: '#FFE4C4',
}

type Phase = 'welcome' | 'step1' | 'step2' | 'step3' | 'step4'

// ==================== ILLUSTRATIONS ====================

// Abstract floating shapes for background
const FloatingShape = ({
  x,
  y,
  size,
  color,
  delay = 0,
}: {
  x: string
  y: string
  size: number
  color: string
  delay?: number
}) => (
  <MotionBox
    animate={{
      y: [0, -12, 0],
      x: [0, 6, 0],
      scale: [1, 1.05, 1],
    }}
    transition={{
      duration: 8 + delay * 2,
      repeat: Infinity,
      ease: 'easeInOut',
      delay: delay,
    }}
    sx={{
      position: 'absolute',
      left: x,
      top: y,
      width: size,
      height: size,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
      opacity: 0.5,
    }}
  />
)

// Modern form card illustration
const FormCardIllustration = ({
  showCheck = false,
}: {
  showCheck?: boolean
}) => (
  <svg width="240" height="210" viewBox="0 0 180 160" fill="none">
    {/* Card shadow */}
    <rect
      x="8"
      y="12"
      width="164"
      height="140"
      rx="16"
      fill={colors.borderGray}
      opacity="0.3"
    />
    {/* Card body */}
    <rect x="4" y="8" width="164" height="140" rx="16" fill={colors.white} />
    <rect
      x="4"
      y="8"
      width="164"
      height="140"
      rx="16"
      stroke={colors.borderGray}
      strokeWidth="1.5"
    />

    {/* Header bar */}
    <rect
      x="4"
      y="8"
      width="164"
      height="36"
      rx="16"
      fill={colors.primaryBlue}
    />
    <rect x="4" y="28" width="164" height="16" fill={colors.primaryBlue} />
    <text
      x="86"
      y="30"
      textAnchor="middle"
      fill={colors.white}
      fontSize="12"
      fontWeight="600"
    >
      New Invitation
    </text>

    {/* Form fields */}
    {/* Name field */}
    <text x="20" y="60" fill={colors.mediumGray} fontSize="9" fontWeight="500">
      Name
    </text>
    <rect x="20" y="66" width="140" height="24" rx="6" fill={colors.paleGray} />
    <text
      x="28"
      y="82"
      fill={colors.primaryBlue}
      fontSize="11"
      fontWeight="600"
    >
      John Doe
    </text>

    {/* Date field */}
    <text x="20" y="102" fill={colors.mediumGray} fontSize="9" fontWeight="500">
      Date
    </text>
    <rect x="20" y="108" width="68" height="24" rx="6" fill={colors.paleGray} />
    <text x="28" y="124" fill={colors.darkGray} fontSize="10">
      05/20/2024
    </text>

    {/* Access Code field */}
    <text x="96" y="102" fill={colors.mediumGray} fontSize="9" fontWeight="500">
      Access Code
    </text>
    <rect x="96" y="108" width="64" height="24" rx="6" fill={colors.paleGray} />
    <text x="104" y="124" fill={colors.darkGray} fontSize="10" fontWeight="700">
      ABC123
    </text>

    {/* Success badge */}
    {showCheck && (
      <g>
        <circle cx="160" cy="16" r="14" fill={colors.accentGreen} />
        <path
          d="M152 16L158 22L168 12"
          stroke={colors.white}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    )}
  </svg>
)

// Curved arrow connecting elements
const CurvedArrow = ({ animated = true }: { animated?: boolean }) => (
  <svg width="100" height="75" viewBox="0 0 80 60" fill="none">
    <motion.path
      d="M5 30 Q 40 5, 70 30"
      stroke={colors.primaryBlue}
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
      strokeDasharray={animated ? '6 4' : '0'}
      initial={animated ? { strokeDashoffset: 10 } : {}}
      animate={animated ? { strokeDashoffset: 0 } : {}}
      transition={
        animated ? { duration: 0.6, repeat: Infinity, ease: 'linear' } : {}
      }
    />
    <motion.path
      d="M65 25 L70 30 L65 35"
      stroke={colors.primaryBlue}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      animate={animated ? { x: [0, 3, 0] } : {}}
      transition={animated ? { duration: 0.8, repeat: Infinity } : {}}
    />
  </svg>
)

// Modern smartphone with QR code
const SmartphoneWithQR = ({
  size = 100,
  showBadge = false,
}: {
  size?: number
  showBadge?: boolean
}) => (
  <svg width={size} height={size * 1.9} viewBox="0 0 100 190" fill="none">
    {/* Phone shadow */}
    <rect
      x="12"
      y="12"
      width="80"
      height="170"
      rx="14"
      fill={colors.borderGray}
      opacity="0.2"
    />
    {/* Phone body */}
    <rect x="8" y="8" width="80" height="170" rx="14" fill={colors.darkGray} />
    <rect x="12" y="20" width="72" height="150" rx="6" fill={colors.white} />

    {/* Top notch */}
    <rect x="32" y="10" width="32" height="6" rx="3" fill={colors.mediumGray} />

    {/* QR Code */}
    <rect
      x="22"
      y="40"
      width="52"
      height="52"
      rx="4"
      fill={colors.white}
      stroke={colors.borderGray}
      strokeWidth="1"
    />
    {/* QR pattern - more detailed */}
    <rect x="26" y="44" width="14" height="14" fill={colors.darkGray} />
    <rect x="29" y="47" width="8" height="8" fill={colors.white} />
    <rect x="31" y="49" width="4" height="4" fill={colors.darkGray} />

    <rect x="56" y="44" width="14" height="14" fill={colors.darkGray} />
    <rect x="59" y="47" width="8" height="8" fill={colors.white} />
    <rect x="61" y="49" width="4" height="4" fill={colors.darkGray} />

    <rect x="26" y="74" width="14" height="14" fill={colors.darkGray} />
    <rect x="29" y="77" width="8" height="8" fill={colors.white} />
    <rect x="31" y="79" width="4" height="4" fill={colors.darkGray} />

    {/* Random QR bits */}
    <rect x="44" y="52" width="6" height="6" fill={colors.darkGray} />
    <rect x="52" y="62" width="4" height="4" fill={colors.darkGray} />
    <rect x="58" y="70" width="6" height="6" fill={colors.darkGray} />
    <rect x="44" y="66" width="4" height="6" fill={colors.darkGray} />
    <rect x="64" y="80" width="4" height="4" fill={colors.darkGray} />

    {/* Visitor info below QR */}
    <rect x="22" y="100" width="52" height="4" rx="2" fill={colors.paleBlue} />
    <rect x="22" y="108" width="40" height="4" rx="2" fill={colors.paleBlue} />

    {/* Valid badge */}
    <rect
      x="22"
      y="124"
      width="52"
      height="24"
      rx="12"
      fill={colors.paleGreen}
    />
    <circle cx="36" cy="136" r="6" fill={colors.accentGreen} />
    <path
      d="M33 136L35 138L39 134"
      stroke={colors.white}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <text
      x="48"
      y="140"
      fill={colors.accentGreen}
      fontSize="10"
      fontWeight="600"
    >
      VALID
    </text>

    {/* Home indicator */}
    <rect
      x="36"
      y="174"
      width="24"
      height="4"
      rx="2"
      fill={colors.mediumGray}
    />

    {/* Success badge */}
    {showBadge && (
      <g>
        <circle cx="84" cy="16" r="12" fill={colors.accentGreen} />
        <path
          d="M78 16L82 20L90 12"
          stroke={colors.white}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    )}
  </svg>
)

// Envelope icon for email indication
const EnvelopeIcon = ({ size = 40 }: { size?: number }) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 40 30" fill="none">
    <rect
      x="2"
      y="2"
      width="36"
      height="26"
      rx="4"
      fill={colors.paleBlue}
      stroke={colors.primaryBlue}
      strokeWidth="1.5"
    />
    <path
      d="M4 6L20 18L36 6"
      stroke={colors.primaryBlue}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
)

// Security officer illustration (simplified, faceless)
const SecurityOfficerIllustration = ({ size = 100 }: { size?: number }) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 100 140" fill="none">
    {/* Body */}
    <ellipse cx="50" cy="100" rx="28" ry="35" fill="#475569" />

    {/* Shoulders/arms */}
    <ellipse cx="24" cy="90" rx="10" ry="16" fill="#475569" />
    <ellipse cx="76" cy="90" rx="10" ry="16" fill="#475569" />

    {/* Badge/insignia */}
    <ellipse cx="58" cy="78" rx="8" ry="6" fill="#FCD34D" />
    <circle cx="58" cy="78" r="4" fill="#F59E0B" />

    {/* Collar/uniform detail */}
    <path
      d="M38 70 L50 80 L62 70"
      stroke="#334155"
      strokeWidth="3"
      strokeLinecap="round"
    />

    {/* Neck */}
    <rect x="42" y="50" width="16" height="16" rx="4" fill={colors.skinTone} />

    {/* Head */}
    <ellipse cx="50" cy="35" rx="22" ry="26" fill={colors.skinTone} />

    {/* Cap */}
    <ellipse cx="50" cy="18" rx="24" ry="12" fill="#334155" />
    <rect x="26" y="18" width="48" height="10" fill="#334155" />
    <rect x="28" y="26" width="44" height="4" rx="2" fill="#1E293B" />

    {/* Cap badge */}
    <ellipse cx="50" cy="23" rx="6" ry="4" fill="#FCD34D" />

    {/* Face features (minimal) */}
    <ellipse
      cx="50"
      cy="44"
      rx="4"
      ry="2"
      fill={colors.lightGray}
      opacity="0.3"
    />
  </svg>
)

// QR Scanner Terminal
const ScannerTerminal = ({ verified = false }: { verified?: boolean }) => (
  <svg width="160" height="210" viewBox="0 0 120 160" fill="none">
    {/* Terminal base */}
    <rect
      x="30"
      y="130"
      width="60"
      height="20"
      rx="4"
      fill={colors.mediumGray}
    />
    <ellipse
      cx="60"
      cy="150"
      rx="40"
      ry="8"
      fill={colors.lightGray}
      opacity="0.5"
    />

    {/* Terminal stand */}
    <rect
      x="50"
      y="100"
      width="20"
      height="35"
      rx="4"
      fill={colors.lightGray}
    />

    {/* Scanner head */}
    <rect
      x="20"
      y="20"
      width="80"
      height="85"
      rx="8"
      fill={colors.white}
      stroke={colors.borderGray}
      strokeWidth="2"
    />

    {/* Screen */}
    <rect
      x="28"
      y="28"
      width="64"
      height="50"
      rx="4"
      fill={verified ? colors.paleGreen : colors.paleBlue}
    />

    {/* Scanner indicator light */}
    <motion.circle
      cx="60"
      cy="53"
      r="8"
      fill={verified ? colors.accentGreen : colors.primaryBlue}
      animate={!verified ? { opacity: [0.5, 1, 0.5] } : {}}
      transition={{ duration: 1.2, repeat: Infinity }}
    />

    {/* Scan line when not verified */}
    {!verified && (
      <motion.rect
        x="32"
        y="32"
        width="56"
        height="3"
        rx="1.5"
        fill={colors.primaryBlue}
        animate={{ y: [32, 70, 32] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    )}

    {/* Checkmark when verified */}
    {verified && (
      <motion.path
        d="M48 53L56 61L72 45"
        stroke={colors.accentGreen}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5 }}
      />
    )}

    {/* Bottom indicator */}
    <rect
      x="35"
      y="86"
      width="50"
      height="12"
      rx="6"
      fill={verified ? colors.accentGreen : colors.lightGray}
    />
  </svg>
)

// Smartphone being held up (for scanning)
const PhoneWithQRSmall = ({ size = 70 }: { size?: number }) => (
  <svg width={size} height={size * 1.6} viewBox="0 0 70 112" fill="none">
    {/* Phone body */}
    <rect x="5" y="5" width="60" height="102" rx="10" fill={colors.darkGray} />
    <rect x="9" y="14" width="52" height="84" rx="4" fill={colors.white} />

    {/* QR Code */}
    <rect
      x="17"
      y="26"
      width="36"
      height="36"
      rx="2"
      fill={colors.white}
      stroke={colors.borderGray}
    />
    <rect x="20" y="29" width="10" height="10" fill={colors.darkGray} />
    <rect x="22" y="31" width="6" height="6" fill={colors.white} />
    <rect x="40" y="29" width="10" height="10" fill={colors.darkGray} />
    <rect x="42" y="31" width="6" height="6" fill={colors.white} />
    <rect x="20" y="49" width="10" height="10" fill={colors.darkGray} />
    <rect x="22" y="51" width="6" height="6" fill={colors.white} />
    <rect x="32" y="38" width="6" height="6" fill={colors.darkGray} />
    <rect x="44" y="52" width="4" height="4" fill={colors.darkGray} />

    {/* Info text */}
    <rect x="17" y="70" width="36" height="4" rx="2" fill={colors.paleBlue} />
    <rect x="17" y="78" width="28" height="4" rx="2" fill={colors.paleBlue} />

    {/* Home indicator */}
    <rect
      x="25"
      y="102"
      width="20"
      height="3"
      rx="1.5"
      fill={colors.mediumGray}
    />
  </svg>
)

// Automated Security Gate
const AutomatedGate = ({ isOpen = false }: { isOpen?: boolean }) => (
  <svg width="280" height="250" viewBox="0 0 180 160" fill="none">
    {/* Floor */}
    <ellipse cx="90" cy="150" rx="80" ry="10" fill={colors.paleGray} />

    {/* Left pillar */}
    <rect
      x="15"
      y="20"
      width="20"
      height="120"
      rx="4"
      fill={colors.mediumGray}
    />
    <rect x="15" y="20" width="20" height="20" rx="4" fill={colors.darkGray} />

    {/* Right pillar */}
    <rect
      x="145"
      y="20"
      width="20"
      height="120"
      rx="4"
      fill={colors.mediumGray}
    />
    <rect x="145" y="20" width="20" height="20" rx="4" fill={colors.darkGray} />

    {/* Top bar */}
    <rect x="10" y="15" width="160" height="12" rx="4" fill={colors.darkGray} />

    {/* Gate barriers */}
    <motion.g
      animate={{
        rotate: isOpen ? -80 : 0,
        originX: '35px',
        originY: '70px',
      }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <rect
        x="35"
        y="67"
        width="50"
        height="8"
        rx="4"
        fill={colors.lightGray}
      />
    </motion.g>

    <motion.g
      animate={{
        rotate: isOpen ? 80 : 0,
        originX: '145px',
        originY: '70px',
      }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <rect
        x="95"
        y="67"
        width="50"
        height="8"
        rx="4"
        fill={colors.lightGray}
      />
    </motion.g>

    {/* Status lights */}
    <motion.circle
      cx="25"
      cy="50"
      r="6"
      fill={isOpen ? colors.accentGreen : '#EF4444'}
      animate={isOpen ? { opacity: [0.7, 1, 0.7] } : {}}
      transition={{ duration: 1, repeat: Infinity }}
    />
    <motion.circle
      cx="155"
      cy="50"
      r="6"
      fill={isOpen ? colors.accentGreen : '#EF4444'}
      animate={isOpen ? { opacity: [0.7, 1, 0.7] } : {}}
      transition={{ duration: 1, repeat: Infinity }}
    />

    {/* Green glow effect when open */}
    {isOpen && (
      <motion.rect
        x="40"
        y="40"
        width="100"
        height="90"
        rx="8"
        fill={colors.paleGreen}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ duration: 0.4 }}
      />
    )}

    {/* Arrow showing movement direction */}
    {isOpen && (
      <motion.g
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <path
          d="M70 95 L90 110 L110 95"
          stroke={colors.accentGreen}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <motion.path
          d="M90 80 L90 110"
          stroke={colors.accentGreen}
          strokeWidth="3"
          strokeLinecap="round"
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      </motion.g>
    )}
  </svg>
)

// Dashboard Panel illustration
const DashboardPanel = () => (
  <svg width="380" height="290" viewBox="0 0 260 200" fill="none">
    {/* Panel shadow */}
    <rect
      x="8"
      y="12"
      width="244"
      height="180"
      rx="16"
      fill={colors.borderGray}
      opacity="0.3"
    />
    {/* Panel body */}
    <rect x="4" y="8" width="244" height="180" rx="16" fill={colors.white} />
    <rect
      x="4"
      y="8"
      width="244"
      height="180"
      rx="16"
      stroke={colors.borderGray}
      strokeWidth="1.5"
    />

    {/* Header */}
    <rect
      x="4"
      y="8"
      width="244"
      height="40"
      rx="16"
      fill={colors.primaryBlue}
    />
    <rect x="4" y="32" width="244" height="16" fill={colors.primaryBlue} />
    <text x="24" y="34" fill={colors.white} fontSize="13" fontWeight="600">
      Visitor Check-in Log
    </text>

    {/* Column headers */}
    <text x="24" y="64" fill={colors.mediumGray} fontSize="9" fontWeight="600">
      NAME
    </text>
    <text x="110" y="64" fill={colors.mediumGray} fontSize="9" fontWeight="600">
      TIME
    </text>
    <text x="180" y="64" fill={colors.mediumGray} fontSize="9" fontWeight="600">
      STATUS
    </text>

    {/* Row 1 */}
    <rect x="12" y="72" width="228" height="36" rx="8" fill={colors.paleGray} />
    <text x="24" y="94" fill={colors.darkGray} fontSize="11" fontWeight="500">
      John Doe
    </text>
    <text x="110" y="94" fill={colors.mediumGray} fontSize="10">
      09:15 AM
    </text>
    <rect
      x="175"
      y="82"
      width="56"
      height="18"
      rx="9"
      fill={colors.paleGreen}
    />
    <circle cx="185" cy="91" r="5" fill={colors.accentGreen} />
    <path
      d="M182.5 91L184 92.5L187.5 89"
      stroke={colors.white}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <text
      x="193"
      y="95"
      fill={colors.accentGreen}
      fontSize="8"
      fontWeight="600"
    >
      In
    </text>

    {/* Row 2 */}
    <rect
      x="12"
      y="114"
      width="228"
      height="36"
      rx="8"
      fill={colors.white}
      stroke={colors.borderGray}
      strokeWidth="1"
    />
    <text x="24" y="136" fill={colors.darkGray} fontSize="11" fontWeight="500">
      Jane Smith
    </text>
    <text x="110" y="136" fill={colors.mediumGray} fontSize="10">
      10:32 AM
    </text>
    <rect
      x="175"
      y="124"
      width="56"
      height="18"
      rx="9"
      fill={colors.paleGreen}
    />
    <circle cx="185" cy="133" r="5" fill={colors.accentGreen} />
    <path
      d="M182.5 133L184 134.5L187.5 131"
      stroke={colors.white}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <text
      x="193"
      y="137"
      fill={colors.accentGreen}
      fontSize="8"
      fontWeight="600"
    >
      In
    </text>

    {/* Row 3 */}
    <rect
      x="12"
      y="156"
      width="228"
      height="28"
      rx="8"
      fill={colors.paleGray}
    />
    <text x="24" y="174" fill={colors.darkGray} fontSize="11" fontWeight="500">
      Mike Johnson
    </text>
    <text x="110" y="174" fill={colors.mediumGray} fontSize="10">
      11:05 AM
    </text>
    <rect
      x="175"
      y="162"
      width="56"
      height="18"
      rx="9"
      fill={colors.paleGreen}
    />
    <circle cx="185" cy="171" r="5" fill={colors.accentGreen} />
    <path
      d="M182.5 171L184 172.5L187.5 169"
      stroke={colors.white}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <text
      x="193"
      y="175"
      fill={colors.accentGreen}
      fontSize="8"
      fontWeight="600"
    >
      In
    </text>
  </svg>
)

// Checkmark badge component
const CheckBadge = ({ size = 28 }: { size?: number }) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    initial={{ scale: 0, rotate: -180 }}
    animate={{ scale: 1, rotate: 0 }}
    transition={{ type: 'spring', bounce: 0.5 }}
  >
    <circle cx="14" cy="14" r="13" fill={colors.accentGreen} />
    <motion.path
      d="M8 14L12 18L20 10"
      stroke={colors.white}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    />
  </motion.svg>
)

// ==================== SCREEN COMPONENTS ====================

// Welcome Screen - Modern abstract blue gradient with organic shapes
const WelcomeScreen = ({ isVisible }: { isVisible: boolean }) => (
  <AnimatePresence>
    {isVisible && (
      <MotionBox
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
        sx={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(135deg, 
            #8B9FD6 0%, 
            #A7BDE8 25%, 
            #7BA3E0 50%, 
            #9BB8ED 75%, 
            #87CEEB 100%)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10,
          overflow: 'hidden',
        }}
      >
        {/* Large translucent organic shapes - Layer 1 (back) */}
        <MotionBox
          animate={{
            x: [0, 20, 0],
            y: [0, -15, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{ repeat: Infinity, duration: 12, ease: 'easeInOut' }}
          sx={{
            position: 'absolute',
            top: '-15%',
            left: '-10%',
            width: '50%',
            height: '60%',
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.12) 0%, transparent 70%)',
            borderRadius: '60% 40% 50% 50%',
            filter: 'blur(2px)',
          }}
        />
        <MotionBox
          animate={{
            x: [0, -25, 0],
            y: [0, 20, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{ repeat: Infinity, duration: 15, ease: 'easeInOut' }}
          sx={{
            position: 'absolute',
            bottom: '-20%',
            right: '-15%',
            width: '55%',
            height: '65%',
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.1) 0%, transparent 70%)',
            borderRadius: '50% 60% 40% 50%',
            filter: 'blur(3px)',
          }}
        />

        {/* Layer 2 (mid) - Organic floating blobs */}
        <MotionBox
          animate={{
            x: [0, 15, 0],
            y: [0, -25, 0],
          }}
          transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut' }}
          sx={{
            position: 'absolute',
            top: '20%',
            right: '15%',
            width: 180,
            height: 180,
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.08) 0%, transparent 65%)',
            borderRadius: '45% 55% 50% 50%',
          }}
        />
        <MotionBox
          animate={{
            x: [0, -20, 0],
            y: [0, 15, 0],
          }}
          transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
          sx={{
            position: 'absolute',
            bottom: '25%',
            left: '10%',
            width: 150,
            height: 150,
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.1) 0%, transparent 60%)',
            borderRadius: '55% 45% 50% 50%',
          }}
        />

        {/* Geometric accents - Thin diagonal lines */}
        <Box
          sx={{
            position: 'absolute',
            top: '10%',
            left: '20%',
            width: 120,
            height: 1,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
            transform: 'rotate(-25deg)',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: '15%',
            right: '18%',
            width: 80,
            height: 1,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)',
            transform: 'rotate(30deg)',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '40%',
            right: '8%',
            width: 60,
            height: 1,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
            transform: 'rotate(-15deg)',
          }}
        />

        {/* Small dots scattered */}
        {[
          { top: '12%', left: '35%', size: 4 },
          { top: '25%', left: '75%', size: 3 },
          { top: '60%', left: '85%', size: 5 },
          { top: '75%', left: '25%', size: 3 },
          { top: '85%', left: '60%', size: 4 },
          { top: '18%', left: '55%', size: 3 },
          { top: '45%', left: '12%', size: 4 },
        ].map((dot, i) => (
          <MotionBox
            key={i}
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{
              repeat: Infinity,
              duration: 3 + i * 0.5,
              ease: 'easeInOut',
            }}
            sx={{
              position: 'absolute',
              top: dot.top,
              left: dot.left,
              width: dot.size,
              height: dot.size,
              borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,0.25)',
            }}
          />
        ))}

        {/* Soft streaks */}
        <MotionBox
          animate={{ opacity: [0.05, 0.12, 0.05] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
          sx={{
            position: 'absolute',
            top: '30%',
            left: '5%',
            width: 200,
            height: 2,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 30%, rgba(255,255,255,0.2) 70%, transparent 100%)',
            transform: 'rotate(-5deg)',
            borderRadius: 1,
          }}
        />
        <MotionBox
          animate={{ opacity: [0.08, 0.15, 0.08] }}
          transition={{
            repeat: Infinity,
            duration: 5,
            ease: 'easeInOut',
            delay: 1,
          }}
          sx={{
            position: 'absolute',
            bottom: '35%',
            right: '5%',
            width: 150,
            height: 2,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.18) 30%, rgba(255,255,255,0.18) 70%, transparent 100%)',
            transform: 'rotate(8deg)',
            borderRadius: 1,
          }}
        />

        {/* Main text */}
        <MotionTypography
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          sx={{
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
            fontWeight: 600,
            color: colors.white,
            textTransform: 'lowercase',
            letterSpacing: '-0.02em',
            mb: 1,
            textShadow: '0 2px 20px rgba(0,0,0,0.1)',
            zIndex: 5,
          }}
        >
          welcome to myvipass
        </MotionTypography>

        <MotionTypography
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          sx={{
            fontSize: { xs: '0.875rem', md: '1rem' },
            color: 'rgba(255,255,255,0.9)',
            fontWeight: 400,
            textShadow: '0 1px 10px rgba(0,0,0,0.1)',
            zIndex: 5,
          }}
        >
          www.myvipass.com
        </MotionTypography>
      </MotionBox>
    )}
  </AnimatePresence>
)

// Step Indicator
const StepIndicator = ({
  currentStep,
  totalSteps,
}: {
  currentStep: number
  totalSteps: number
}) => (
  <Box
    sx={{
      position: 'absolute',
      bottom: 16,
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: 1,
      zIndex: 20,
    }}
  >
    {[...Array(totalSteps)].map((_, i) => (
      <MotionBox
        key={i}
        animate={{
          scale: currentStep === i + 1 ? 1.2 : 1,
          backgroundColor:
            currentStep === i + 1 ? colors.primaryBlue : colors.lightGray,
        }}
        transition={{ duration: 0.3 }}
        sx={{ width: 8, height: 8, borderRadius: '50%' }}
      />
    ))}
  </Box>
)

// Step Label
const StepLabel = ({
  stepNumber,
  title,
}: {
  stepNumber: number
  title: string
}) => (
  <MotionBox
    initial={{ opacity: 0, y: -10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 10 }}
    transition={{ duration: 0.4 }}
    sx={{
      position: 'absolute',
      top: 16,
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      zIndex: 20,
    }}
  >
    <Box
      sx={{
        width: 26,
        height: 26,
        borderRadius: '50%',
        bgcolor: colors.primaryBlue,
        color: colors.white,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.8rem',
        fontWeight: 600,
      }}
    >
      {stepNumber}
    </Box>
    <Typography
      sx={{
        fontSize: { xs: '0.8rem', md: '0.95rem' },
        fontWeight: 600,
        color: colors.darkGray,
      }}
    >
      {title}
    </Typography>
  </MotionBox>
)

// Step 1: Create Secure Invitation
const Step1Animation = ({ isVisible }: { isVisible: boolean }) => {
  const [showCheck, setShowCheck] = useState(false)
  const [showQRPhone, setShowQRPhone] = useState(false)

  useEffect(() => {
    if (isVisible) {
      const timer1 = setTimeout(() => setShowCheck(true), 800)
      const timer2 = setTimeout(() => setShowQRPhone(true), 1200)
      return () => {
        clearTimeout(timer1)
        clearTimeout(timer2)
      }
    } else {
      setShowCheck(false)
      setShowQRPhone(false)
    }
  }, [isVisible])

  return (
    <AnimatePresence>
      {isVisible && (
        <MotionBox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: colors.veryPaleBlue,
          }}
        >
          <StepLabel stepNumber={1} title="Create Secure Invitation" />

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1, md: 3 },
              flexWrap: 'wrap',
              justifyContent: 'center',
              px: 2,
            }}
          >
            {/* Form Card */}
            <MotionBox
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <FormCardIllustration showCheck={showCheck} />
            </MotionBox>

            {/* Curved Arrow */}
            <MotionBox
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: showQRPhone ? 1 : 0,
                opacity: showQRPhone ? 1 : 0,
              }}
              transition={{ duration: 0.3 }}
            >
              <CurvedArrow animated={true} />
            </MotionBox>

            {/* Smartphone with QR + Envelope */}
            <MotionBox
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: showQRPhone ? 1 : 0 }}
              transition={{ duration: 0.5 }}
              sx={{ position: 'relative' }}
            >
              <SmartphoneWithQR size={120} showBadge={showCheck} />

              {/* Envelope icon */}
              <MotionBox
                initial={{ scale: 0 }}
                animate={{ scale: showCheck ? 1 : 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                sx={{
                  position: 'absolute',
                  top: -10,
                  left: -20,
                }}
              >
                <EnvelopeIcon size={50} />
              </MotionBox>
            </MotionBox>
          </Box>
        </MotionBox>
      )}
    </AnimatePresence>
  )
}

// Step 2: Guest Verification at Gate - Premium Design
const Step2Animation = ({ isVisible }: { isVisible: boolean }) => {
  const [phoneApproach, setPhoneApproach] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [verified, setVerified] = useState(false)

  useEffect(() => {
    if (isVisible) {
      const timer1 = setTimeout(() => setPhoneApproach(true), 300)
      const timer2 = setTimeout(() => setScanning(true), 1000)
      const timer3 = setTimeout(() => setVerified(true), 2200)
      return () => {
        clearTimeout(timer1)
        clearTimeout(timer2)
        clearTimeout(timer3)
      }
    } else {
      setPhoneApproach(false)
      setScanning(false)
      setVerified(false)
    }
  }, [isVisible])

  return (
    <AnimatePresence>
      {isVisible && (
        <MotionBox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: `linear-gradient(180deg, ${colors.veryPaleBlue} 0%, ${colors.paleGray} 100%)`,
            overflow: 'hidden',
          }}
        >
          <StepLabel stepNumber={2} title="Guest Verification at Gate" />

          {/* Unified Scene Container */}
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              maxWidth: 500,
              height: 320,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Environment - Floor/Surface with perspective */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '90%',
                height: 60,
                background: `linear-gradient(180deg, ${colors.borderGray} 0%, ${colors.paleGray} 100%)`,
                borderRadius: '50%',
                opacity: 0.6,
              }}
            />

            {/* Access Terminal - Central Element */}
            <MotionBox
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              sx={{
                position: 'relative',
                zIndex: 2,
              }}
            >
              <svg width="200" height="280" viewBox="0 0 200 280" fill="none">
                {/* Terminal Base - Sleek pedestal */}
                <defs>
                  <linearGradient
                    id="terminalBody"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#F8FAFC" />
                    <stop offset="100%" stopColor="#E2E8F0" />
                  </linearGradient>
                  <linearGradient
                    id="terminalSide"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#CBD5E1" />
                    <stop offset="100%" stopColor="#94A3B8" />
                  </linearGradient>
                  <linearGradient
                    id="screenGradient"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor={verified ? '#DCFCE7' : '#E0E7FF'}
                    />
                    <stop
                      offset="100%"
                      stopColor={verified ? '#BBF7D0' : '#C7D2FE'}
                    />
                  </linearGradient>
                  <filter
                    id="glowEffect"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Stand base */}
                <ellipse
                  cx="100"
                  cy="268"
                  rx="55"
                  ry="10"
                  fill="#94A3B8"
                  opacity="0.4"
                />

                {/* Stand pillar */}
                <rect
                  x="88"
                  y="200"
                  width="24"
                  height="70"
                  rx="4"
                  fill="url(#terminalSide)"
                />
                <rect
                  x="90"
                  y="200"
                  width="20"
                  height="70"
                  rx="3"
                  fill="url(#terminalBody)"
                />

                {/* Terminal head - main body */}
                <rect
                  x="30"
                  y="40"
                  width="140"
                  height="165"
                  rx="12"
                  fill="url(#terminalSide)"
                />
                <rect
                  x="32"
                  y="42"
                  width="136"
                  height="161"
                  rx="10"
                  fill="url(#terminalBody)"
                />

                {/* Screen bezel */}
                <rect
                  x="45"
                  y="55"
                  width="110"
                  height="120"
                  rx="6"
                  fill="#1E293B"
                />

                {/* Screen */}
                <rect
                  x="50"
                  y="60"
                  width="100"
                  height="110"
                  rx="4"
                  fill="url(#screenGradient)"
                />

                {/* Scan target area */}
                <rect
                  x="60"
                  y="75"
                  width="80"
                  height="80"
                  rx="8"
                  fill="rgba(255,255,255,0.5)"
                  stroke={verified ? colors.accentGreen : colors.primaryBlue}
                  strokeWidth="2"
                  strokeDasharray={verified ? '0' : '8 4'}
                />

                {/* Corner markers for scan area */}
                <path
                  d="M62 85 L62 77 L70 77"
                  stroke={verified ? colors.accentGreen : colors.primaryBlue}
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M138 85 L138 77 L130 77"
                  stroke={verified ? colors.accentGreen : colors.primaryBlue}
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M62 145 L62 153 L70 153"
                  stroke={verified ? colors.accentGreen : colors.primaryBlue}
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M138 145 L138 153 L130 153"
                  stroke={verified ? colors.accentGreen : colors.primaryBlue}
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Status indicator light */}
                <circle
                  cx="100"
                  cy="182"
                  r="6"
                  fill={
                    verified
                      ? colors.accentGreen
                      : scanning
                        ? colors.primaryBlue
                        : colors.lightGray
                  }
                />

                {/* Brand/Logo area */}
                <rect
                  x="70"
                  y="192"
                  width="60"
                  height="4"
                  rx="2"
                  fill={colors.borderGray}
                />
              </svg>

              {/* Scan Line Animation */}
              {scanning && !verified && (
                <MotionBox
                  sx={{
                    position: 'absolute',
                    top: 75,
                    left: 50,
                    width: 100,
                    height: 3,
                    background: `linear-gradient(90deg, transparent 0%, ${colors.primaryBlue} 50%, transparent 100%)`,
                    borderRadius: 2,
                  }}
                  animate={{ y: [0, 85, 0] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              )}

              {/* Verification Checkmark */}
              {verified && (
                <MotionBox
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', bounce: 0.4, duration: 0.6 }}
                  sx={{
                    position: 'absolute',
                    top: 95,
                    left: 70,
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    bgcolor: colors.accentGreen,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 0 30px ${colors.accentGreen}40`,
                  }}
                >
                  <motion.svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                  >
                    <motion.path
                      d="M8 16L14 22L24 10"
                      stroke={colors.white}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.4, delay: 0.2 }}
                    />
                  </motion.svg>
                </MotionBox>
              )}

              {/* Ambient glow when verified */}
              {verified && (
                <MotionBox
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  sx={{
                    position: 'absolute',
                    top: 40,
                    left: 30,
                    width: 140,
                    height: 165,
                    borderRadius: 3,
                    background: `radial-gradient(ellipse at center, ${colors.accentGreen}20 0%, transparent 70%)`,
                    pointerEvents: 'none',
                  }}
                />
              )}
            </MotionBox>

            {/* Phone with hand - approaching from left */}
            <MotionBox
              initial={{ x: -120, opacity: 0, rotate: 15 }}
              animate={{
                x: phoneApproach ? -20 : -100,
                opacity: phoneApproach ? 1 : 0,
                rotate: phoneApproach ? 5 : 15,
              }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              sx={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-180px, -60px)',
                zIndex: 3,
              }}
            >
              <svg width="120" height="180" viewBox="0 0 120 180" fill="none">
                {/* Hand */}
                <ellipse
                  cx="60"
                  cy="145"
                  rx="35"
                  ry="30"
                  fill={colors.skinTone}
                />
                <ellipse
                  cx="35"
                  cy="130"
                  rx="12"
                  ry="22"
                  fill={colors.skinTone}
                  transform="rotate(-15 35 130)"
                />
                <ellipse
                  cx="85"
                  cy="130"
                  rx="10"
                  ry="18"
                  fill={colors.skinTone}
                  transform="rotate(15 85 130)"
                />

                {/* Phone body */}
                <rect
                  x="25"
                  y="10"
                  width="70"
                  height="130"
                  rx="10"
                  fill="#0F172A"
                />
                <rect
                  x="29"
                  y="18"
                  width="62"
                  height="114"
                  rx="6"
                  fill={colors.white}
                />

                {/* Phone notch */}
                <rect
                  x="45"
                  y="12"
                  width="30"
                  height="5"
                  rx="2.5"
                  fill="#334155"
                />

                {/* QR Code on screen */}
                <rect
                  x="37"
                  y="35"
                  width="46"
                  height="46"
                  rx="3"
                  fill={colors.white}
                  stroke={colors.borderGray}
                  strokeWidth="1"
                />

                {/* QR Pattern */}
                <rect
                  x="40"
                  y="38"
                  width="12"
                  height="12"
                  fill={colors.darkGray}
                />
                <rect x="43" y="41" width="6" height="6" fill={colors.white} />
                <rect
                  x="68"
                  y="38"
                  width="12"
                  height="12"
                  fill={colors.darkGray}
                />
                <rect x="71" y="41" width="6" height="6" fill={colors.white} />
                <rect
                  x="40"
                  y="66"
                  width="12"
                  height="12"
                  fill={colors.darkGray}
                />
                <rect x="43" y="69" width="6" height="6" fill={colors.white} />
                <rect
                  x="54"
                  y="50"
                  width="6"
                  height="6"
                  fill={colors.darkGray}
                />
                <rect
                  x="62"
                  y="58"
                  width="4"
                  height="4"
                  fill={colors.darkGray}
                />
                <rect
                  x="70"
                  y="68"
                  width="6"
                  height="6"
                  fill={colors.darkGray}
                />
                <rect
                  x="54"
                  y="66"
                  width="4"
                  height="6"
                  fill={colors.darkGray}
                />

                {/* Text below QR */}
                <rect
                  x="37"
                  y="88"
                  width="46"
                  height="4"
                  rx="2"
                  fill={colors.paleBlue}
                />
                <rect
                  x="37"
                  y="96"
                  width="34"
                  height="4"
                  rx="2"
                  fill={colors.paleBlue}
                />

                {/* Valid status */}
                <rect
                  x="37"
                  y="108"
                  width="46"
                  height="18"
                  rx="9"
                  fill={verified ? colors.paleGreen : colors.paleBlue}
                />
                <text
                  x="60"
                  y="121"
                  textAnchor="middle"
                  fill={verified ? colors.accentGreen : colors.primaryBlue}
                  fontSize="9"
                  fontWeight="600"
                >
                  {verified ? 'VERIFIED' : 'READY'}
                </text>

                {/* Home indicator */}
                <rect
                  x="45"
                  y="136"
                  width="30"
                  height="4"
                  rx="2"
                  fill="#64748B"
                />
              </svg>

              {/* Phone screen glow when scanning */}
              {scanning && !verified && (
                <MotionBox
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  sx={{
                    position: 'absolute',
                    top: 18,
                    left: 29,
                    width: 62,
                    height: 114,
                    borderRadius: 1.5,
                    background: `radial-gradient(ellipse at center, ${colors.primaryBlue}30 0%, transparent 70%)`,
                    pointerEvents: 'none',
                  }}
                />
              )}
            </MotionBox>

            {/* Connection beam/rays when scanning */}
            {scanning && (
              <MotionBox
                sx={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-80px, -20px)',
                  zIndex: 1,
                }}
              >
                <svg width="100" height="60" viewBox="0 0 100 60" fill="none">
                  <motion.path
                    d="M0 30 Q 50 15, 100 30"
                    stroke={verified ? colors.accentGreen : colors.primaryBlue}
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.4"
                    strokeDasharray="4 4"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6 }}
                  />
                  {!verified && (
                    <>
                      <motion.circle
                        cx="25"
                        cy="25"
                        r="3"
                        fill={colors.primaryBlue}
                        animate={{ opacity: [0, 1, 0], x: [0, 75, 75] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                      <motion.circle
                        cx="25"
                        cy="35"
                        r="2"
                        fill={colors.primaryBlue}
                        animate={{ opacity: [0, 0.7, 0], x: [0, 75, 75] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 0.3,
                        }}
                      />
                    </>
                  )}
                </svg>
              </MotionBox>
            )}
          </Box>

          {/* Status Text */}
          <MotionBox
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            sx={{
              mt: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 3,
              py: 1,
              borderRadius: 2,
              bgcolor: verified ? colors.paleGreen : 'transparent',
              transition: 'background-color 0.4s ease',
            }}
          >
            {verified && <CheckBadge size={20} />}
            <Typography
              sx={{
                fontSize: '0.9rem',
                fontWeight: 600,
                color: verified ? colors.accentGreen : colors.mediumGray,
                transition: 'color 0.4s ease',
              }}
            >
              {verified
                ? 'Access Verified'
                : scanning
                  ? 'Scanning QR Code...'
                  : 'Present QR Code'}
            </Typography>
          </MotionBox>
        </MotionBox>
      )}
    </AnimatePresence>
  )
}

// Step 3: Access Granted
const Step3Animation = ({ isVisible }: { isVisible: boolean }) => {
  const [gateOpen, setGateOpen] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    if (isVisible) {
      const timer1 = setTimeout(() => setGateOpen(true), 500)
      const timer2 = setTimeout(() => setShowSuccess(true), 1000)
      return () => {
        clearTimeout(timer1)
        clearTimeout(timer2)
      }
    } else {
      setGateOpen(false)
      setShowSuccess(false)
    }
  }, [isVisible])

  return (
    <AnimatePresence>
      {isVisible && (
        <MotionBox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: colors.veryPaleBlue,
          }}
        >
          <StepLabel stepNumber={3} title="Access Granted" />

          {/* Gate illustration */}
          <MotionBox
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
          >
            <AutomatedGate isOpen={gateOpen} />
          </MotionBox>

          {/* Success message */}
          {showSuccess && (
            <MotionBox
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              sx={{
                mt: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                bgcolor: colors.paleGreen,
                px: 3,
                py: 1,
                borderRadius: 2,
              }}
            >
              <CheckBadge size={20} />
              <Typography
                sx={{
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: colors.accentGreen,
                }}
              >
                Welcome! Access Granted
              </Typography>
            </MotionBox>
          )}
        </MotionBox>
      )}
    </AnimatePresence>
  )
}

// Step 4: Admin Dashboard / Check-in Log
const Step4Animation = ({ isVisible }: { isVisible: boolean }) => {
  const [showRows, setShowRows] = useState(0)

  useEffect(() => {
    if (isVisible) {
      const timer1 = setTimeout(() => setShowRows(1), 400)
      const timer2 = setTimeout(() => setShowRows(2), 800)
      const timer3 = setTimeout(() => setShowRows(3), 1200)
      return () => {
        clearTimeout(timer1)
        clearTimeout(timer2)
        clearTimeout(timer3)
      }
    } else {
      setShowRows(0)
    }
  }, [isVisible])

  return (
    <AnimatePresence>
      {isVisible && (
        <MotionBox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: colors.veryPaleBlue,
          }}
        >
          <StepLabel stepNumber={4} title="Admin Dashboard" />

          {/* Dashboard panel */}
          <MotionBox
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.5, type: 'spring', bounce: 0.3 }}
            sx={{
              position: 'relative',
              filter:
                showRows >= 3
                  ? `drop-shadow(0 8px 32px rgba(79, 125, 243, 0.15))`
                  : 'none',
              transition: 'filter 0.4s ease',
            }}
          >
            <DashboardPanel />

            {/* Animated highlight overlay for rows */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                pointerEvents: 'none',
              }}
            >
              <svg width="380" height="290" viewBox="0 0 260 200" fill="none">
                {showRows >= 1 && (
                  <motion.rect
                    x="12"
                    y="72"
                    width="228"
                    height="36"
                    rx="8"
                    fill={colors.primaryBlue}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  />
                )}
                {showRows >= 2 && (
                  <motion.rect
                    x="12"
                    y="114"
                    width="228"
                    height="36"
                    rx="8"
                    fill={colors.primaryBlue}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  />
                )}
                {showRows >= 3 && (
                  <motion.rect
                    x="12"
                    y="156"
                    width="228"
                    height="28"
                    rx="8"
                    fill={colors.primaryBlue}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  />
                )}
              </svg>
            </Box>
          </MotionBox>

          {/* Caption */}
          {showRows >= 3 && (
            <MotionTypography
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              sx={{
                mt: 2,
                fontSize: '0.8rem',
                color: colors.mediumGray,
              }}
            >
              Real-time visitor tracking and management
            </MotionTypography>
          )}
        </MotionBox>
      )}
    </AnimatePresence>
  )
}

// ==================== MAIN COMPONENT ====================

export default function WorkflowAnimation() {
  const [currentPhase, setCurrentPhase] = useState<Phase>('welcome')

  const phaseDurations: Record<Phase, number> = {
    welcome: 4500,
    step1: 4500,
    step2: 4200,
    step3: 4000,
    step4: 4500,
  }

  const phases: Phase[] = ['welcome', 'step1', 'step2', 'step3', 'step4']

  const advancePhase = useCallback(() => {
    setCurrentPhase((prev) => {
      const currentIndex = phases.indexOf(prev)
      const nextIndex = (currentIndex + 1) % phases.length
      return phases[nextIndex]
    })
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      advancePhase()
    }, phaseDurations[currentPhase])

    return () => clearTimeout(timer)
  }, [currentPhase, advancePhase])

  const getCurrentStep = () => {
    const stepMap: Record<Phase, number> = {
      welcome: 0,
      step1: 1,
      step2: 2,
      step3: 3,
      step4: 4,
    }
    return stepMap[currentPhase]
  }

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        bgcolor: colors.veryPaleBlue,
        borderRadius: 4,
        overflow: 'hidden',
      }}
    >
      <WelcomeScreen isVisible={currentPhase === 'welcome'} />
      <Step1Animation isVisible={currentPhase === 'step1'} />
      <Step2Animation isVisible={currentPhase === 'step2'} />
      <Step3Animation isVisible={currentPhase === 'step3'} />
      <Step4Animation isVisible={currentPhase === 'step4'} />

      {currentPhase !== 'welcome' && (
        <StepIndicator currentStep={getCurrentStep()} totalSteps={4} />
      )}
    </Box>
  )
}

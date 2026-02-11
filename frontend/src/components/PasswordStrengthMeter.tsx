import { useMemo, useEffect } from 'react'
import { Box, Typography, LinearProgress } from '@mui/material'
import zxcvbn from 'zxcvbn'

interface PasswordStrengthMeterProps {
  password: string
  minStrength?: number // Configurable threshold (0-100), default 65
  onValidationChange?: (isValid: boolean) => void // Callback when validation state changes
  onScoreChange?: (score: number) => void // Callback when score changes
}

/**
 * Real-time password strength feedback component using zxcvbn.
 *
 * Provides continuous, non-punitive feedback on password strength
 * with a visual meter and helpful messages.
 */
export const PasswordStrengthMeter = ({
  password,
  minStrength = 65,
  onValidationChange,
  onScoreChange,
}: PasswordStrengthMeterProps) => {
  // Calculate strength score on every keystroke (no debounce)
  const strengthData = useMemo(() => {
    if (!password) {
      return { score: 0, normalizedScore: 0, feedback: '' }
    }

    const result = zxcvbn(password)

    // zxcvbn returns a score from 0-4
    // Convert to 0-100 scale using entropy-like calculation
    // Score 0 = 0-20, Score 1 = 21-40, Score 2 = 41-60, Score 3 = 61-80, Score 4 = 81-100
    // Also factor in guesses_log10 for more granular feedback
    const baseScore = result.score * 20
    const guessesLog = Math.min(result.guesses_log10, 12) // Cap at 12 (trillion guesses)
    const entropyBonus = Math.min((guessesLog / 12) * 20, 20) // Up to 20 bonus points
    const normalizedScore = Math.min(Math.round(baseScore + entropyBonus), 100)

    // Get feedback message from zxcvbn or generate one
    let feedback = ''
    if (result.feedback.warning) {
      feedback = result.feedback.warning
    } else if (result.feedback.suggestions.length > 0) {
      feedback = result.feedback.suggestions[0]
    }

    return {
      score: result.score,
      normalizedScore,
      feedback,
      crackTime: result.crack_times_display.offline_slow_hashing_1e4_per_second,
    }
  }, [password])

  // Determine color based on score
  const getColor = (score: number): string => {
    if (score < 40) return '#f44336' // Red - weak
    if (score < 65) return '#ff9800' // Amber - medium
    return '#4caf50' // Green - strong
  }

  // Get strength label
  const getStrengthLabel = (score: number): string => {
    if (score < 25) return 'Very Weak'
    if (score < 40) return 'Weak'
    if (score < 65) return 'Fair'
    if (score < 80) return 'Strong'
    return 'Very Strong'
  }

  const color = getColor(strengthData.normalizedScore)
  const strengthLabel = getStrengthLabel(strengthData.normalizedScore)

  // Explicit password requirements
  const hasMinLength = password.length >= 8
  const hasNumber = /\d/.test(password)
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(
    password,
  )
  const meetsExplicitRequirements = hasMinLength && hasNumber && hasSpecialChar

  // Password is valid only if it meets both explicit requirements AND strength threshold
  const meetsRequirement =
    meetsExplicitRequirements && strengthData.normalizedScore >= minStrength

  // Notify parent of validation state changes
  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(meetsRequirement)
    }
  }, [meetsRequirement, onValidationChange])

  // Notify parent of score changes
  useEffect(() => {
    if (onScoreChange) {
      onScoreChange(strengthData.normalizedScore)
    }
  }, [strengthData.normalizedScore, onScoreChange])

  if (!password) {
    return null
  }

  return (
    <Box sx={{ width: '100%', mt: 1 }}>
      {/* Strength meter */}
      <LinearProgress
        variant="determinate"
        value={strengthData.normalizedScore}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: 'rgba(0, 0, 0, 0.1)',
          '& .MuiLinearProgress-bar': {
            backgroundColor: color,
            borderRadius: 4,
            transition: 'transform 0.2s ease, background-color 0.3s ease',
          },
        }}
      />

      {/* Strength score and label */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mt: 0.5,
        }}
      >
        <Typography variant="caption" sx={{ color, fontWeight: 500 }}>
          {strengthLabel}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Strength: {strengthData.normalizedScore}/100
        </Typography>
      </Box>

      {/* Feedback messages */}
      <Box sx={{ mt: 0.5 }}>
        {/* Password requirements checklist */}
        <Box sx={{ mb: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: hasMinLength ? '#4caf50' : '#f44336',
              display: 'block',
            }}
          >
            {hasMinLength ? '✓' : '✗'} At least 8 characters
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: hasNumber ? '#4caf50' : '#f44336',
              display: 'block',
            }}
          >
            {hasNumber ? '✓' : '✗'} Contains at least one number
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: hasSpecialChar ? '#4caf50' : '#f44336',
              display: 'block',
            }}
          >
            {hasSpecialChar ? '✓' : '✗'} Contains at least one special character
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color:
                strengthData.normalizedScore >= minStrength
                  ? '#4caf50'
                  : '#f44336',
              display: 'block',
            }}
          >
            {strengthData.normalizedScore >= minStrength ? '✓' : '✗'} Password
            strength score is at least 65
          </Typography>
        </Box>

        {meetsRequirement ? (
          <Typography
            variant="caption"
            sx={{ color: '#4caf50', display: 'block' }}
          >
            ✓ Your password meets all requirements
          </Typography>
        ) : (
          <Typography
            variant="caption"
            sx={{ color: '#ff9800', display: 'block' }}
          >
            Please meet all requirements above
          </Typography>
        )}

        {/* zxcvbn feedback suggestion */}
        {strengthData.feedback && !meetsRequirement && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 0.25, fontStyle: 'italic' }}
          >
            Tip: {strengthData.feedback}
          </Typography>
        )}

        {/* Crack time estimate for extra context */}
        {strengthData.normalizedScore > 0 && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 0.25 }}
          >
            Estimated crack time: {strengthData.crackTime}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default PasswordStrengthMeter

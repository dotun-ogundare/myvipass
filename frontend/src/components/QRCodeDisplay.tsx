import { useEffect, useRef } from 'react'
import { Box, Typography, Paper, Button } from '@mui/material'
import { DownloadOutlined, PrintOutlined } from '@mui/icons-material'
import QRCode from 'qrcode'

// Cosmetic prefix shown to unauthorized scanners (65 characters)
const QR_PREFIX = 'Rejected: Scan is only permitted at authorized facility boundary.'

interface QRCodeDisplayProps {
  data: string
  size?: number
  title?: string
  subtitle?: string
  showDownload?: boolean
  showPrint?: boolean
}

export default function QRCodeDisplay({
  data,
  size = 300,
  title,
  subtitle,
  showDownload = true,
  showPrint = true,
}: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvasRef.current && data) {
      // Prepend rejection message for unauthorized scanners
      const prefixedData = QR_PREFIX + data
      QRCode.toCanvas(
        canvasRef.current,
        prefixedData,
        {
          width: size,
          margin: 2,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        },
        (error) => {
          if (error) console.error('QR Code generation error:', error)
        }
      )
    }
  }, [data, size])

  const handleDownload = () => {
    if (canvasRef.current) {
      const url = canvasRef.current.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `vipass-qr-${Date.now()}.png`
      link.href = url
      link.click()
    }
  }

  const handlePrint = () => {
    const printWindow = window.open('', '', 'width=600,height=600')
    if (printWindow && canvasRef.current) {
      const imageUrl = canvasRef.current.toDataURL('image/png')
      printWindow.document.write(`
        <html>
          <head>
            <title>ViPass QR Code</title>
            <style>
              body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                font-family: Arial, sans-serif;
                padding: 20px;
              }
              h2 {
                margin: 0 0 10px 0;
                color: #333;
              }
              p {
                margin: 0 0 20px 0;
                color: #666;
              }
              img {
                border: 2px solid #ddd;
                border-radius: 8px;
                padding: 10px;
              }
              @media print {
                body {
                  margin: 0;
                  padding: 40px;
                }
              }
            </style>
          </head>
          <body>
            ${title ? `<h2>${title}</h2>` : ''}
            ${subtitle ? `<p>${subtitle}</p>` : ''}
            <img src="${imageUrl}" alt="QR Code" />
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
      }}
    >
      {title && (
        <Typography variant="h6" gutterBottom align="center">
          {title}
        </Typography>
      )}

      {subtitle && (
        <Typography
          variant="body2"
          color="text.secondary"
          gutterBottom
          align="center"
          sx={{ mb: 2 }}
        >
          {subtitle}
        </Typography>
      )}

      <Box
        sx={{
          p: 2,
          bgcolor: 'white',
          borderRadius: 1,
          border: '2px solid',
          borderColor: 'divider',
        }}
      >
        <canvas ref={canvasRef} />
      </Box>

      {(showDownload || showPrint) && (
        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
          {showDownload && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadOutlined />}
              onClick={handleDownload}
            >
              Download
            </Button>
          )}
          {showPrint && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<PrintOutlined />}
              onClick={handlePrint}
            >
              Print
            </Button>
          )}
        </Box>
      )}
    </Paper>
  )
}

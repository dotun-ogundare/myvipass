import { Box, Container, Typography, Link, Chip } from '@mui/material'
import { motion } from 'framer-motion'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

interface PolicySection {
  title: string
  content: React.ReactNode
}

const sections: PolicySection[] = [
  {
    title: 'What Information Do We Collect?',
    content: (
      <>
        <Typography variant="body1" sx={{ mb: 2 }}>
          The information we collect depends on the degree of your engagement
          with us starting from the moment you visit our website as an
          unidentified web user.
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Typography
            variant="body1"
            sx={{ fontWeight: 600, color: 'secondary.main', mb: 0.5 }}
          >
            Unidentified web users
          </Typography>
          <Typography variant="body1">
            This is the category you fall into when you initially visit our
            website as a web surfer to browse through our services. At this
            point, we automatically collect certain information such as IP
            addresses, location, language preferences, referring URLs, and
            browser features. This information does not reveal your private
            identity or any data that is specific to you. It primarily helps us
            maintain the security and operation of our services. Unlike many
            businesses, we do not collect information through cookies and
            similar technologies for marketing purposes.
          </Typography>
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography
            variant="body1"
            sx={{ fontWeight: 600, color: 'secondary.main', mb: 0.5 }}
          >
            Prospective Clients
          </Typography>
          <Typography variant="body1">
            This is the category you fall into after you have reached out to us
            through the Contact Sales page of our website. At this point, we
            collect your name and email address for the purpose of maintaining
            further correspondence relating to your inquiry.
          </Typography>
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography
            variant="body1"
            sx={{ fontWeight: 600, color: 'secondary.main', mb: 0.5 }}
          >
            Clients
          </Typography>
          <Typography variant="body1">
            This is the category you belong to if you have been onboarded on a
            free trial or if you have paid for the continuous use of our
            service. At this point, we collect essential information needed to
            deliver services to you.
          </Typography>
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography
            variant="body1"
            sx={{ fontWeight: 600, color: 'secondary.main', mb: 0.5 }}
          >
            End Users
          </Typography>
          <Typography variant="body1">
            These are the direct users created by our clients. For example, when
            a residential estate employs our access control service to manage
            access into their estate, all residents within the estate, who
            maintain an account under their estate for the purpose of issuing
            appointments, fall under the category of End Users.
          </Typography>
        </Box>
        <Box>
          <Typography
            variant="body1"
            sx={{ fontWeight: 600, color: 'secondary.main', mb: 0.5 }}
          >
            User Visitors
          </Typography>
          <Typography variant="body1">
            These are individuals invited by End Users to access a client's
            domain. For example, when an End User issues an access pass to his
            visitor, that visitor becomes a user visitor. Their information is
            submitted by their host End Users for the purpose of identity
            verification, access authorization, security, and audit logging
            during their visit.
          </Typography>
        </Box>
      </>
    ),
  },
  {
    title: 'How Do We Use Your Information?',
    content: (
      <>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Your information is processed based on legitimate business needs and
          the fulfillment of our lawful contract to you.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          At every phase of your journey with us, we process your personal
          information with the goal of fulfilling our lawful contract with you.
          We use the information we collect or receive:
        </Typography>
        <Box component="ul" sx={{ pl: 3, mb: 0 }}>
          {[
            'To facilitate account creation and log in. If you link your account with a third party (such as your Google or Facebook account), we use the information you allowed us to collect to facilitate your login to our platform.',
            'Fulfill and manage your orders. We may use your information to fulfill and manage your orders, payments, and service requests.',
            'Request Feedback. We may use your information to request feedback and to contact you about your use of our services.',
            'To enforce our terms & conditions and legal obligations pertaining to our service to you.',
            'To respond to legal requests and prevent harm. If we receive a subpoena or other legal request, we may need to inspect the data we hold to determine how to respond. In any case, you will be duly informed.',
            'To manage user accounts. We may use your information to manage your account for as long as you are maintaining it.',
            'To respond to user inquiries & offer support. We may use your information to respond to your inquiries and solve any potential issues you might have with the use of our service.',
            'To provide your service. We use the data you provide to directly provide the services you have subscribed for on our platform.',
            'For other Business Purposes. We may use your information to identify usage trends and perform other analytics for business insights. This does not include data associated with individual users. We do not use identifiable personal information.',
          ].map((item, i) => (
            <Typography key={i} component="li" variant="body1" sx={{ mb: 1.5 }}>
              {item}
            </Typography>
          ))}
        </Box>
      </>
    ),
  },
  {
    title: 'Will Your Information Be Shared with Anyone?',
    content: (
      <>
        <Typography variant="body1" sx={{ mb: 2 }}>
          We only share information with your consent whenever it is needed to
          comply with law or fulfill our obligations with you.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          We may process or share data based on the following legal basis:
        </Typography>
        <Box component="ul" sx={{ pl: 3, mb: 2 }}>
          {[
            'Consent: We may process your data if you have given us specific consent to use your personal information for a specific purpose.',
            'Performance of a Contract: We may process your personal information to fulfill the terms of our contract.',
            'Legal Obligations: We may disclose your information with your consent in a court order, or a subpoena or as evidence in a litigation involving us.',
            'Vital Interests: We may disclose your information when necessary to investigate, prevent potential violations of our policies such as suspected fraud, illegal activities or situations involving threats to public safety.',
          ].map((item, i) => (
            <Typography key={i} component="li" variant="body1" sx={{ mb: 1.5 }}>
              {item}
            </Typography>
          ))}
        </Box>
        <Typography variant="body1" sx={{ mb: 2 }}>
          More specifically, we may need to process your data or share your
          personal information in the following situations:
        </Typography>
        <Box component="ul" sx={{ pl: 3 }}>
          <Typography component="li" variant="body1" sx={{ mb: 1.5 }}>
            <strong>
              Vendors, Consultants, and Other Third-Party Service Providers.
            </strong>{' '}
            We may share your data with third-party vendors, service providers,
            contractors, or agents who perform services to you and require
            access to such information to do that work. An example would be a
            third-party security company providing services to you, who need
            data on the appointments created to determine whether to grant or
            deny access to your facility. In the same manner, we may share your
            data with third-party vendors that perform services to us whenever
            we require such to meet our obligation to you. An example would be
            sharing your payment data with a payment processing company. Unless
            described in this Policy, we do not share, sell, rent, or trade any
            of your information with third parties for their promotional
            purposes.
          </Typography>
          <Typography component="li" variant="body1" sx={{ mb: 1.5 }}>
            <strong>Business Transfers.</strong> We may share or transfer your
            information in connection with any merger, sale of company assets,
            financing, or acquisition of all or a portion of our business to
            another company for the purpose of service continuity.
          </Typography>
        </Box>
      </>
    ),
  },
  {
    title: 'Security and Confidentiality',
    content: (
      <Typography variant="body1">
        We prioritize the protection of sensitive data and implement
        comprehensive security measures to ensure its confidentiality and
        integrity. While the information we collect automatically, such as IP
        addresses, browser and device characteristics, and usage data, does not
        reveal your specific identity, we treat all collected data with the
        utmost care. Sensitive information such as your appointments data is
        encrypted both in transit and at rest using advanced encryption
        protocols. Access to this data is strictly limited to authorized
        personnel within your domain, protected through multi-factor
        authentication, and managed under stringent access controls. We use
        measures and procedures that substantially reduce the risks of data
        misuse. In the event of a data breach, we have established an incident
        response plan to swiftly address and mitigate any impacts, including
        notifying affected individuals as required by law. Our security
        practices are designed to maintain the security and operation of our
        services, in compliance with relevant legal standards, and include
        regular audits and monitoring to identify and address potential risks.
      </Typography>
    ),
  },
  {
    title: 'Do We Use Cookies and Other Tracking Technologies?',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{
            mb: 2,
            fontStyle: 'italic',
            color: 'text.secondary',
            fontWeight: 500,
          }}
        >
          In Short: We do not directly use cookies and other tracking
          technologies, but we may employ the services of third-party services
          that use cookies.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          We may use third-party analytics providers who use tools, such as
          Google Analytics, to enhance our website analytics. You may check your
          browser's settings menu for a list of the cookies currently in use on
          our website. You may contact us if you have questions about any
          specific cookie or other technology.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Tracking technologies such as cookies, web beacons are generally used
          to understand how users navigate sites and the contents they view. For
          example, when you first arrive at a website, several session cookies
          that track how long you stay on each page may be installed. In some
          cases, persistent cookies that keep track of the number of returning
          visitors may be installed.
        </Typography>
        <Typography variant="body1">
          These cookies, web beacons, and tracking technologies are generally
          used to improve site performance and to learn how users arrive at and
          interact with the features of the website of concern and other
          websites. These cookies or technologies may be provided by our trusted
          third-party service providers. For example, we currently work with
          certain analytics providers (such as Google) who analyze the usage of
          our website. This information may be analyzed in the aggregate by our
          third-party partners.
        </Typography>
      </>
    ),
  },
  {
    title: 'How Long Do We Keep Your Information?',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{
            mb: 2,
            fontStyle: 'italic',
            color: 'text.secondary',
            fontWeight: 500,
          }}
        >
          We keep your information for as long as necessary to fulfill the
          purposes outlined in this privacy notice unless otherwise required by
          law.
        </Typography>
        <Typography variant="body1">
          We will only keep your personal information for as long as it is
          necessary for the purposes set out in this privacy notice unless a
          longer retention period is required or permitted by law (such as tax,
          accounting, or other legal requirements). We generally do not keep
          data beyond the lifespan of your account with us. When we have no
          ongoing legitimate business need to process your personal information,
          we will either delete or anonymize it.
        </Typography>
      </>
    ),
  },
  {
    title: 'What Are Your Privacy Rights?',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{
            mb: 2,
            fontStyle: 'italic',
            color: 'text.secondary',
            fontWeight: 500,
          }}
        >
          Regardless of your region and where there are no legal constraints,
          you have full rights and full control over all your data with us. You
          may review, change, or terminate your account at any time.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          You have the following rights:
        </Typography>
        <Box component="ol" sx={{ pl: 3, mb: 2 }}>
          <Typography component="li" variant="body1" sx={{ mb: 1 }}>
            Right to request access and obtain a copy of your personal
            information.
          </Typography>
          <Typography component="li" variant="body1" sx={{ mb: 1 }}>
            Right to request rectification or erasure.
          </Typography>
          <Typography component="li" variant="body1" sx={{ mb: 1 }}>
            Right to restrict the processing of your personal information.
          </Typography>
          <Typography component="li" variant="body1" sx={{ mb: 1 }}>
            Right, if applicable, to data portability.
          </Typography>
        </Box>
        <Typography variant="body1" sx={{ mb: 2 }}>
          In certain circumstances, you may also have the right to object to the
          processing of your personal information under specific conditions. To
          make such a request, please send an email to{' '}
          <Link href="mailto:support@myvipass.com" sx={{ fontWeight: 600 }}>
            support@myvipass.com
          </Link>
          . We will consider and act upon any of such request. If we rely on
          your consent to process your personal information, you have the right
          to withdraw your consent at any time. Please note, however, that this
          will not affect the lawfulness of the processing before its
          withdrawal.
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          If you are a resident of the European Economic Area and you believe we
          are unlawfully processing your personal information, you also have the
          right to complain to your local data protection supervisory authority.
          You can find their contact details at{' '}
          <Link
            href="http://ec.europa.eu/justice/data-protection/bodies/authorities/index_en.htm"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ fontWeight: 600 }}
          >
            ec.europa.eu
          </Link>
          .
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          If you have questions or comments about your privacy rights, you may
          email us at{' '}
          <Link href="mailto:support@myvipass.com" sx={{ fontWeight: 600 }}>
            support@myvipass.com
          </Link>
          .
        </Typography>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: 'secondary.main',
            mb: 1.5,
            mt: 3,
          }}
        >
          Account Information
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          If you would at any time like to review or change the information in
          your account or terminate your account, you can:
        </Typography>
        <Box component="ul" sx={{ pl: 3, mb: 2 }}>
          <Typography component="li" variant="body1" sx={{ mb: 1 }}>
            Log into your account settings and update your user account.
          </Typography>
          <Typography component="li" variant="body1" sx={{ mb: 1 }}>
            Contact us using the contact information provided.
          </Typography>
        </Box>
        <Typography variant="body1">
          Upon your request to terminate your account, we will deactivate or
          delete your account and information from our active databases.
          However, in certain circumstances, some information may be retained in
          our files to prevent fraud, troubleshoot problems, assist with any
          investigations, enforce our Terms of Use, and/or comply with legal
          requirements.
        </Typography>
      </>
    ),
  },
  {
    title: 'Do We Make Updates to This Policy?',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{
            mb: 2,
            fontStyle: 'italic',
            color: 'text.secondary',
            fontWeight: 500,
          }}
        >
          Yes, we will update this policy as necessary to stay compliant with
          relevant laws.
        </Typography>
        <Typography variant="body1">
          We may update this privacy notice from time to time. The updated
          version will be indicated by an updated "Revised" date, and the
          updated version will be effective as soon as it is accessible. If we
          make material changes to this privacy notice, we may notify you either
          by prominently posting a notification on your profile page or by
          directly sending you an email. We encourage you to review this privacy
          notice frequently to be informed of how we are protecting your
          information.
        </Typography>
      </>
    ),
  },
  {
    title: 'How Can You Contact Us About This Policy?',
    content: (
      <Typography variant="body1">
        If you have questions or comments about this policy, you may contact our
        Data Protection Officer (DPO), by email at{' '}
        <Link href="mailto:dpo@myvipass.com" sx={{ fontWeight: 600 }}>
          dpo@myvipass.com
        </Link>
        .
      </Typography>
    ),
  },
  {
    title:
      'How Can You Review, Update, or Delete the Data We Collect from You?',
    content: (
      <Typography variant="body1">
        Based on the laws of some countries, you may have the right to request
        access to the personal information we collect from you, change that
        information, or delete it in some circumstances. To request review,
        update, or deletion of your personal information, please send us a
        request via email at{' '}
        <Link href="mailto:support@myvipass.com" sx={{ fontWeight: 600 }}>
          support@myvipass.com
        </Link>
        .
      </Typography>
    ),
  },
]

export default function PrivacyPolicyPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <Box component="main" sx={{ flex: 1 }}>
        {/* Hero */}
        <Box
          component="section"
          sx={{
            position: 'relative',
            overflow: 'hidden',
            pt: { xs: 14, md: 18 },
            pb: { xs: 4, md: 6 },
            background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -200,
              right: -200,
              width: 500,
              height: 500,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(37, 99, 235, 0.05) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: -100,
              left: -150,
              width: 400,
              height: 400,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(37, 99, 235, 0.03) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          <Container maxWidth="md">
            <Box sx={{ textAlign: 'center' }}>
              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Chip
                  label="Legal"
                  sx={{
                    mb: 3,
                    bgcolor: 'rgba(37, 99, 235, 0.08)',
                    color: 'primary.main',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    px: 1.5,
                    py: 2.5,
                    borderRadius: '20px',
                  }}
                />
              </MotionBox>

              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.05 }}
              >
                <Typography
                  variant="h1"
                  component="h1"
                  sx={{
                    mb: 2.5,
                    color: 'secondary.main',
                    fontSize: {
                      xs: '2.25rem',
                      sm: '2.75rem',
                      md: '3.25rem',
                      lg: '3.5rem',
                    },
                    lineHeight: 1.1,
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Privacy{' '}
                  <Box component="span" sx={{ color: '#5E82D8' }}>
                    Policy
                  </Box>
                </Typography>
              </MotionBox>

              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                  }}
                >
                  Last revised: February 2026
                </Typography>
              </MotionBox>
            </Box>
          </Container>
        </Box>

        {/* Introduction */}
        <Box
          component="section"
          sx={{
            py: { xs: 5, md: 6 },
            bgcolor: '#fff',
          }}
        >
          <Container maxWidth="md">
            <MotionBox
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                  mb: 3,
                }}
              >
                Thank you for choosing to be part of our community at myVIPASS,
                otherwise referred to as "Company", "we", "us", or "our" in this
                notice. Protecting the personal information and privacy of our
                clients is a matter of policy priority for us. If you have any
                question concerning your personal information, please contact{' '}
                <Link
                  href="mailto:support@myvipass.com"
                  sx={{ fontWeight: 600 }}
                >
                  support@myvipass.com
                </Link>
                .
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                }}
              >
                In this page we provide information about what data we collect,
                how we use it, and what rights you have in relation to your
                data. This privacy notice applies to all services we provide at
                myVIPASS. We have ensured to prepare the document in a
                reader-friendly way to help you understand how we process your
                data.
              </Typography>
            </MotionBox>
          </Container>
        </Box>

        {/* Policy Sections */}
        {sections.map((section, index) => (
          <Box
            key={index}
            component="section"
            sx={{
              py: { xs: 4, md: 5 },
              bgcolor: index % 2 === 0 ? '#F8FAFC' : '#fff',
            }}
          >
            <Container maxWidth="md">
              <MotionBox
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
              >
                <Box
                  sx={{
                    py: { xs: 3, md: 4 },
                    px: { xs: 3, md: 4 },
                    borderRadius: 3,
                    bgcolor: index % 2 === 0 ? '#fff' : '#F8FAFC',
                    border: '1px solid',
                    borderColor: 'grey.100',
                    boxShadow: '0 1px 4px rgba(0, 0, 0, 0.03)',
                  }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 700,
                      color: 'secondary.main',
                      mb: 2.5,
                      fontSize: { xs: '1.15rem', md: '1.35rem' },
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 6,
                        height: 28,
                        borderRadius: 1,
                        bgcolor: 'primary.main',
                        flexShrink: 0,
                      }}
                    />
                    {section.title}
                  </Typography>

                  <Box
                    sx={{
                      '& .MuiTypography-body1': {
                        color: 'text.secondary',
                        fontSize: { xs: '0.9rem', md: '0.95rem' },
                        lineHeight: 1.85,
                      },
                    }}
                  >
                    {section.content}
                  </Box>
                </Box>
              </MotionBox>
            </Container>
          </Box>
        ))}
      </Box>

      <Footer />
    </Box>
  )
}

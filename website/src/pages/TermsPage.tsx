import { Box, Container, Typography, Link, Chip } from '@mui/material'
import { motion } from 'framer-motion'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

interface TermsSection {
  title: string
  content: React.ReactNode
}

const sections: TermsSection[] = [
  {
    title: 'License Grant',
    content: (
      <>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Subject to the terms and conditions of these Terms, myVIPASS hereby
          grants you a limited, personal, non-transferable license to use the
          Service in the manner contemplated by these Terms solely for your
          internal business purposes. Users shall have no right to sub-license
          or resell the Service or any component thereof.
        </Typography>
        <Typography variant="body1">
          User privacy is important to us. Please read our{' '}
          <Link href="/privacy" sx={{ fontWeight: 600 }}>
            Privacy Policy
          </Link>{' '}
          carefully for details relating to the collection, use, and disclosure
          of your personal information.
        </Typography>
      </>
    ),
  },
  {
    title: 'Eligibility; Termination',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{ mb: 2, fontWeight: 700, textTransform: 'uppercase' }}
        >
          THE SERVICE IS NOT AVAILABLE TO PERSONS UNDER 18 YEARS OF AGE OR TO
          ANY USERS PREVIOUSLY SUSPENDED OR REMOVED FROM THE SERVICE BY
          MYVIPASS.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          myVIPASS may terminate your account, delete any content or information
          that you have entered, and/or prohibit you from using or accessing the
          Service (or any portion, aspect, or feature of the Service) for any
          reason or no reason, at any time in its sole discretion, with or
          without notice. You agree that myVIPASS, in its sole discretion and
          for any or no reason, may terminate any account (or any part thereof)
          you may have with myVIPASS. myVIPASS reserves the right to discontinue
          any aspect of the Service at any time, including the right to
          discontinue the display of any User Data.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          You agree that any termination of your access to the Service or any
          account you may have or portions thereof may be affected without prior
          notice, you agree that myVIPASS will not be liable to you or any third
          party for such termination. Any suspected fraudulent, abusive, or
          illegal activity that may be grounds for termination of your use of
          the Service may be referred to appropriate law enforcement
          authorities. These remedies are in addition to any other remedies
          myVIPASS may have at law or in equity.
        </Typography>
      </>
    ),
  },
  {
    title: 'Account Activity Responsibility',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          User Accounts
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          In order to use certain aspects of the Service, you will have to
          register for the Service and create an account ("User Account"). When
          creating your account for the Service, you agree to provide true,
          accurate, current, and complete information. You further agree to
          maintain and update your personal information as needed to keep it
          true, accurate, current, and complete. You are solely responsible for
          maintaining the confidentiality of your account and password and for
          restricting access to your computer, and you agree to accept
          responsibility for all activities that occur under your account or
          password.
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          If you have reason to believe that your account is no longer secure
          (for example, in the event of a loss, theft or unauthorized disclosure
          or use of your ID, password, or any credit, debit or charge card
          number), you agree to immediately notify myVIPASS. You may be liable
          for the losses incurred by myVIPASS or others due to any unauthorized
          use of your User Account.
        </Typography>

        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Account Information
        </Typography>
        <Typography variant="body1">
          You acknowledge and agree that myVIPASS may access, preserve and
          disclose your account information and related contents if required to
          do so by law or in a good faith belief that such access, preservation
          or disclosure is reasonably necessary to: (a) comply with legal
          process; (b) enforce these Terms; (c) respond to claims that any User
          Data violates the rights of third parties; (d) respond to your
          requests for customer service; or (e) protect the rights, property or
          personal safety of myVIPASS, its users, or the public.
        </Typography>
      </>
    ),
  },
  {
    title: 'Payment Terms; Charges and Taxes',
    content: (
      <>
        <Typography variant="body1" sx={{ mb: 2 }}>
          You are responsible for paying any applicable fees as set forth on the
          pricing and payment terms provided to and agreed upon by you at the
          time of your order, such as on an e-mail order or invoice, and
          applicable taxes associated with the Service in a timely manner with a
          valid payment method. Unless otherwise stated, all fees are quoted in
          U.S. Dollars. All payments must be made by the methods specified
          within the Service. You agree that we may charge your selected payment
          method for any such fees owed.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          You are required to keep your billing information current, complete,
          and accurate (e.g., a change in billing address, credit card number,
          or expiration date) and to notify myVIPASS if your selected payment
          method is canceled (e.g., for loss or theft). All fees and charges are
          earned upon receipt by us and are nonrefundable (and there are no
          credits) except (a) as expressly set forth herein, and/or (b) as
          required by applicable law.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          You are responsible for all charges incurred under your account made
          by you or anyone who uses your account (including your employees,
          co-workers, colleagues, team members, etc.). If your payment method
          fails or you are past due on amounts owed, we may collect fees owed
          using other collection mechanisms. Your account may be suspended
          without notice to you if payment is past due, regardless of the dollar
          amount. You are also responsible for paying any governmental taxes
          imposed on your use of the Service, including, but not limited to,
          sales, use, or value-added taxes. To the extent myVIPASS is obligated
          to collect such taxes, the applicable tax will be added to your
          billing account.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Authorization to charge your chosen payment method account will remain
          in effect until you cancel or modify your preferences within the
          Service; provided, however, that such notice will not affect charges
          submitted before myVIPASS could reasonably act. Your charges may be
          payable in advance, in arrears, per usage, or as otherwise described
          when you order the applicable service or as provided to you at the
          time of your order, such as on an e-mail order or invoice.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          myVIPASS reserves the right to change the amount of, or basis for
          determining, any fees or charges for the Service we provide, and to
          institute new fees, charges, or terms effective upon prior notice to
          our Users. You will receive notice of any fee changes at least
          fourteen (14) days before the scheduled date of the transaction and
          failure to cancel your account as set forth herein will constitute
          acceptance of such fee change. Any changes to fees will apply only on
          a prospective basis. If you do not agree to any such changes to fees,
          charges, or terms, your sole remedy is to cancel your subscription.
          Fees paid for any subscription term are paid in advance and are not
          refundable in whole or in part.
        </Typography>
        <Typography
          variant="body1"
          sx={{ mb: 2, fontWeight: 700, textTransform: 'uppercase' }}
        >
          YOUR SERVICE WILL BE AUTOMATICALLY RENEWED AND YOUR CREDIT CARD
          ACCOUNT (OR OTHER PAYMENT METHOD ACCOUNT) WILL BE CHARGED AS FOLLOWS
          WITHOUT FURTHER AUTHORIZATION FROM YOU: (A) EVERY MONTH FOR MONTHLY
          SUBSCRIPTIONS; (B) UPON EVERY ONE (1) YEAR ANNIVERSARY FOR ANNUAL
          SUBSCRIPTIONS; (C) SUCH OTHER PERIODIC RATE YOU HAVE SELECTED FROM
          AMONG THE OPTIONS OFFERED ON THE SERVICE OR AGREED IN AN ORDER. YOU
          ACKNOWLEDGE THAT YOUR SUBSCRIPTION IS SUBJECT TO AUTOMATIC RENEWALS
          AND YOU CONSENT TO AND ACCEPT RESPONSIBILITY FOR ALL RELATED RECURRING
          CHARGES TO YOUR APPLICABLE PAYMENT METHOD WITHOUT FURTHER
          AUTHORIZATION FROM YOU AND WITHOUT FURTHER NOTICE UNLESS REQUIRED BY
          LAW. YOU ACKNOWLEDGE THAT THE AMOUNT OF THE RECURRING CHARGE MAY
          CHANGE IF THE APPLICABLE TAX RATES CHANGE OR IF THERE HAS BEEN A
          CHANGE IN THE APPLICABLE FEES.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          For annual subscriptions, you will need to provide thirty (30) days'
          notice, prior to the annual renewal date, to give notice that you want
          to cancel your subscription, and the subscription will be canceled
          upon receipt of such notification and no future charges will be made.
          For monthly or other subscriptions, you will need to provide seven (7)
          days' notice, prior to the monthly renewal date, to give notice that
          you want to cancel your subscription, the subscription will be
          canceled upon receipt of such notification and no future charges will
          be made.
        </Typography>
      </>
    ),
  },
  {
    title: 'Acceptable Use Policy',
    content: (
      <>
        <Typography variant="body1" sx={{ mb: 2 }}>
          When using the Service, including sending appointment notices, you
          agree NOT to:
        </Typography>
        <Box component="ul" sx={{ pl: 3, mb: 0 }}>
          {[
            'Upload or transmit via the Service pornographic, threatening, embarrassing, hateful, racially or ethnically insulting, libelous, or otherwise inappropriate content.',
            'Use the Service for any purpose that is unlawful or is otherwise prohibited by these Terms.',
            'Use the Service in any manner that, in our sole discretion, could damage, disable, overburden, or impair the Service.',
            'Use the Service in violation of any terms of service, agreement, privacy policy, or any recognized regulation.',
            'Use the Service in any manner that infringes on access policy or moral right, or use the Service to circumvent any technological protection measure that controls access to a given location.',
            'Attempt to gain unauthorized access to the Service, or any part of them, other User Accounts, computer systems or networks connected to the Service, through hacking, password mining or any other means, or interfere or attempt to interfere with the proper working of the Service.',
            'Modify the Service in any manner or form, or use modified versions of the Service, including but not limited to for the purpose of obtaining unauthorized access to the Service.',
            'Use any robot, spider, scraper, or other automated means to access the Service for any purpose without our express written permission, or bypass any measures we may use to prevent or restrict access to the Service.',
            "Impersonate another person or access another User's User Account without that User's permission or to violate any contractual or fiduciary relationships.",
            'Share myVIPASS-issued passwords with any third party or encourage any other User to do so.',
            'Misrepresent the source, identity, or content of User Data.',
            'Modify, adapt, translate or create derivative works based upon the Service.',
            'Reverse engineer, decompile, disassemble or otherwise attempt to discover the source code of the Service, except and only to the extent that such activity is expressly permitted by applicable law notwithstanding this limitation.',
            'Rent, lease, loan, resell, sublicense, distribute, or otherwise transfer the Service to any third party; provide time sharing or similar services for any third party; or use the Service for any purpose other than your own internal business use.',
            'Remove, circumvent, disable, damage, or otherwise interfere with security-related features of the Service, including creating multiple accounts in order to circumvent the limits of your account type.',
            'Access the Service for competitive purposes if you are a direct competitor of myVIPASS, except with our prior written consent.',
            'Collect or harvest any personally identifiable information, including account names, from the Service.',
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
    title: 'User Data',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Use of User Data
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          By submitting User Data to myVIPASS, you hereby grant, represent, and
          warrant that you have all rights necessary to grant, all rights and
          licenses to the User Data required for myVIPASS and its subcontractors
          and service providers to provide the Service. myVIPASS shall have no
          right to sublicense or resell User Data, except however, that you
          agree that we may collect, analyze, and use data derived from User
          Data, which may include Personal Data and/or information collected
          from or about an individual but which does not identify the individual
          personally, as well as data about you, and other Users' access and use
          of the Service, for purposes of operating, analyzing, improving, or
          marketing the Service and any related services.
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          myVIPASS may: (a) track the number of users on an anonymized aggregate
          basis as part of our marketing efforts to publicize the total number
          of Users of the Service; (b) analyze aggregated usage patterns for
          product development efforts; or (c) use anonymous data derived from
          User Data in a form which may not reasonably identify either a
          particular individual or the User to develop further analytic
          frameworks and application tools. You further agree that myVIPASS will
          have the right, both during and after the term of these Terms, to use,
          store, transmit, distribute, modify, copy, display, sublicense, and
          create derivative works of anonymized, aggregated data.
        </Typography>

        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Your Responsibilities for User Data
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          In connection with User Data, you hereby represent, warrant, and agree
          that: (a) you have obtained the User Data lawfully, and the User Data
          does not and will not violate any applicable laws or any person or
          entity's rights; (b) the User Data is free of all viruses, Trojan
          horses, and other elements that could interrupt or harm the systems or
          software used by myVIPASS; (c) all User Data has and will be collected
          by you in accordance with a privacy policy that permits us to collect,
          use, and disclose such User Data as contemplated under these Terms;
          (d) you are solely responsible for ensuring compliance with all
          privacy laws in all jurisdictions that may apply to User Data provided
          hereunder; (e) myVIPASS may exercise the rights in User Data granted
          hereunder without liability or cost to any third party; and (f) the
          User Data complies with the terms of these Terms. myVIPASS takes no
          responsibility and assumes no liability for any User Data, and you
          will be solely responsible for its User Data and the consequences of
          sharing or disclosing it.
        </Typography>

        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Security Incidents
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          In the event that User Data is disclosed to or accessed by an
          unauthorized party, myVIPASS will promptly notify you and use
          reasonable efforts to cooperate with your investigation of the
          incident; and if such incident triggers any third-party notice
          requirements under applicable laws, you agree that as the owner of the
          User Data, you will be responsible for the timing, content, cost, and
          method of any such notice and compliance with such laws.
        </Typography>

        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          No Responsibility for Backups
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          myVIPASS will not be responsible for any backup, recovery, or other
          steps required to ensure that User Data is recoverable in the case of
          data loss. You are solely responsible for backing up your User Data on
          a regular basis and taking appropriate steps to safeguard and ensure
          the integrity of your User Data.
        </Typography>

        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Rights to User Data
        </Typography>
        <Typography variant="body1">
          You own all rights, title, and interest in and to your User Data.
        </Typography>
      </>
    ),
  },
  {
    title: 'Ownership; Proprietary Rights',
    content: (
      <>
        <Typography variant="body1" sx={{ mb: 2 }}>
          The Service is owned and operated by myVIPASS. The visual interfaces,
          graphics, design, compilation, information, computer code, products,
          software, services, and all other elements of the Service provided by
          myVIPASS, but expressly excluding any of the foregoing owned or
          licensed by and posted to the Service at the direction of Users
          (including without limitation User Data) ("Materials") are protected
          by intellectual property and other applicable laws.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Except for any technology licensed by myVIPASS, which is owned by and
          provided by our third-party licensors, all Materials contained in the
          Service, including without limitation the intellectual property rights
          therein, are the property of myVIPASS or its subsidiaries or
          affiliated companies. All trademarks, service marks, and trade names
          are proprietary to myVIPASS or its affiliates and/or third-party
          licensors.
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Except as expressly provided herein, nothing in these Terms shall be
          deemed to create a license in or under any such Materials or the
          intellectual property rights therein. You agree not to sell, license,
          distribute, copy, modify, publicly perform or display, transmit,
          publish, edit, adapt, create derivative works from, or otherwise make
          unauthorized use of the Materials.
        </Typography>
        <Typography variant="body1">
          You may choose to or we may invite you to submit comments or ideas
          about the Service ("Ideas"). By submitting any Idea, you agree that
          your disclosure is gratuitous, unsolicited and without restriction and
          will not place myVIPASS under any fiduciary or other obligation, and
          that we are free to use the Idea without any additional compensation
          to you, and/or to disclose the Idea on a non-confidential basis or
          otherwise to anyone.
        </Typography>
      </>
    ),
  },
  {
    title: 'Third-Party Sites & Information',
    content: (
      <>
        <Typography variant="body1" sx={{ mb: 2 }}>
          You or the Service may call the servers of other websites or services
          solely at the direction of and as a convenience to You and/or other
          Users ("Third Party Sites"). myVIPASS makes no express or implied
          warranties with regard to the information, or other material,
          products, or services that are contained on or accessible through
          Third-Party Sites. Access and use of Third Party Sites, including the
          information, material, products, and services on such sites or
          available through such sites, is solely at your own risk.
        </Typography>
        <Typography
          variant="body1"
          sx={{ mb: 2, fontWeight: 700, textTransform: 'uppercase' }}
        >
          YOU ACKNOWLEDGE THAT myVIPASS DOES NOT MANAGE OR CONTROL THE USER DATA
          THAT YOU ACCESS, STORE, OR DISTRIBUTE THROUGH THE SERVICE, AND ACCEPTS
          NO RESPONSIBILITY OR LIABILITY FOR THAT INFORMATION REGARDLESS OF
          WHETHER SUCH USER DATA IS TRANSMITTED TO OR BY YOU IN BREACH OF THESE
          TERMS. myVIPASS MAKES NO WARRANTY WITH RESPECT TO SUCH USER DATA YOU
          MAY ACCESS, STORE OR DISTRIBUTE THROUGH THE SERVICE.
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 700, textTransform: 'uppercase' }}
        >
          YOU AGREE TO WAIVE, AND HEREBY DO WAIVE, ANY LEGAL OR EQUITABLE RIGHTS
          OR REMEDIES YOU HAVE OR MAY HAVE AGAINST myVIPASS WITH RESPECT TO
          THIRD-PARTY AND/OR USER DATA THAT YOU CHOOSE TO ACCESS, STORE OR
          DISTRIBUTE, THROUGH THE SERVICE.
        </Typography>
      </>
    ),
  },
  {
    title: 'Security and Privacy Settings',
    content: (
      <Typography variant="body1">
        We have implemented commercially reasonable technical and organizational
        measures designed to secure your User Data from accidental loss and from
        unauthorized access, use, alteration, or disclosure. However, we cannot
        guarantee the safety of data that is within your perimeter of use. You
        understand that internet technologies have the inherent potential for
        disclosure. You acknowledge that you are under no obligation to provide
        Personal Data or other sensitive information in order to use the Service
        and that you provide any such information at your own risk.
      </Typography>
    ),
  },
  {
    title: 'Disclaimers; No Warranties',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{ mb: 2, fontWeight: 700, textTransform: 'uppercase' }}
        >
          THE SERVICE AND ANY THIRD-PARTY OR USER DATA, SOFTWARE, SERVICES, OR
          APPLICATIONS MADE AVAILABLE IN CONJUNCTION WITH OR THROUGH THE SERVICE
          ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND
          EITHER EXPRESS OR IMPLIED. TO THE FULLEST EXTENT PERMISSIBLE PURSUANT
          TO APPLICABLE LAW, MYVIPASS, ITS SUPPLIERS, LICENSORS, AND PARTNERS
          DISCLAIM ALL WARRANTIES, STATUTORY, EXPRESS, OR IMPLIED, INCLUDING,
          BUT NOT LIMITED TO, IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR
          A PARTICULAR PURPOSE, AND NON-INFRINGEMENT OF PROPRIETARY RIGHTS.
        </Typography>
        <Typography
          variant="body1"
          sx={{ mb: 2, fontWeight: 700, textTransform: 'uppercase' }}
        >
          MYVIPASS WILL NOT BE RESPONSIBLE OR LIABLE FOR THE DELETION,
          CORRECTION, DESTRUCTION, DAMAGE, LOSS, OR FAILURE TO STORE OR MAINTAIN
          ANY THIRD-PARTY OR USER DATA.
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 700, textTransform: 'uppercase' }}
        >
          CERTAIN STATE LAWS DO NOT ALLOW LIMITATIONS ON IMPLIED WARRANTIES OR
          THE EXCLUSION OR LIMITATION OF CERTAIN DAMAGES. IF THESE LAWS APPLY TO
          YOU, SOME OR ALL OF THE ABOVE DISCLAIMERS, EXCLUSIONS, OR LIMITATIONS
          MAY NOT APPLY TO YOU, AND YOU MIGHT HAVE ADDITIONAL RIGHTS.
        </Typography>
      </>
    ),
  },
  {
    title: 'Limitations of Liability',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{ mb: 2, fontWeight: 700, textTransform: 'uppercase' }}
        >
          UNDER NO CIRCUMSTANCES, INCLUDING, BUT NOT LIMITED TO, NEGLIGENCE,
          WILL MYVIPASS OR ITS AFFILIATES, CONTRACTORS, EMPLOYEES, AGENTS, OR
          THIRD-PARTY PARTNERS, LICENSORS, OR SUPPLIERS BE LIABLE FOR ANY
          SPECIAL, INDIRECT, INCIDENTAL, CONSEQUENTIAL, PUNITIVE, RELIANCE, OR
          EXEMPLARY DAMAGES THAT RESULT FROM YOUR USE OR YOUR INABILITY TO USE
          THE INFORMATION OR MATERIALS ON THE SERVICE, OR ANY OTHER INTERACTIONS
          WITH MYVIPASS, EVEN IF MYVIPASS OR A MYVIPASS AUTHORIZED
          REPRESENTATIVE HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.
        </Typography>
        <Typography
          variant="body1"
          sx={{ mb: 2, fontWeight: 700, textTransform: 'uppercase' }}
        >
          IN NO EVENT WILL MYVIPASS'S TOTAL LIABILITY TO YOU FOR ALL DAMAGES,
          LOSSES, AND CAUSES OF ACTION EXCEED THE AMOUNT PAID BY YOU, IF ANY,
          FOR ACCESSING THE SERVICE DURING THE MONTH IMMEDIATELY PRECEDING THE
          DAY THE ACT OR OMISSION OCCURRED THAT GAVE RISE TO YOUR CLAIM.
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 700, textTransform: 'uppercase' }}
        >
          YOU ACKNOWLEDGE AND AGREE THAT MYVIPASS HAS OFFERED ITS PRODUCTS AND
          SERVICES, SET ITS PRICES, AND ENTERED INTO THESE TERMS IN RELIANCE
          UPON THE DISCLAIMERS OF WARRANTY AND THE LIMITATIONS OF LIABILITY SET
          FORTH HEREIN, THAT THEY REFLECT A REASONABLE AND FAIR ALLOCATION OF
          RISK BETWEEN THE PARTIES, AND THAT THEY FORM AN ESSENTIAL BASIS OF THE
          BARGAIN BETWEEN YOU AND MYVIPASS.
        </Typography>
      </>
    ),
  },
  {
    title: 'Indemnification',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Our Indemnity
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          MYVIPASS will indemnify, defend and hold you harmless from
          liabilities, losses, and damages finally awarded by a court of
          competent jurisdiction, based on a third-party claim that MYVIPASS's
          proprietary software infringes the intellectual property rights of a
          third party; provided that such indemnity shall not apply if the
          alleged infringement results from (a) use of the software in
          conjunction with any website searches or any other data or the use
          thereof in connection with the software; or (b) unlicensed activities
          and so long as you promptly notify MYVIPASS in writing of any such
          third-party claim and MYVIPASS is permitted to control fully the
          defense and any settlement of such third-party claim as long as such
          settlement shall not include a financial obligation on you or
          implicate you in any alleged infringement action. You shall cooperate
          fully in the defense of such third-party claim and may appear, at your
          own expense, through counsel reasonably acceptable to MYVIPASS.
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          MYVIPASS may settle any third-party claim on a basis requiring
          MYVIPASS to substitute for the software alternative substantially
          equivalent non-infringing programs. In the event that providing an
          acceptable alternative non-infringing program is either not available
          or practical in MYVIPASS's sole reasonable discretion, the parties may
          agree to terminate the Agreement.
        </Typography>

        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Your Indemnity
        </Typography>
        <Typography variant="body1">
          You agree to defend, indemnify and hold harmless MYVIPASS and its
          subsidiaries, agents, managers, and other affiliated companies, and
          their employees, contractors, agents, officers and directors, from and
          against any and all claims, damages, obligations, losses, liabilities,
          costs or debt, and expenses (including but not limited to attorney's
          fees) arising from: (a) your use of and access to the Service,
          including any data or work transmitted or received by you; (b) your
          violation of any term of these Terms; (c) your violation of or User
          Data violating any third-party right, including without limitation any
          right of privacy, publicity rights or intellectual property rights;
          (d) your violation of any law, rule or regulation; (e) any claim or
          damages that arise as a result of any of your User Data; or (f) any
          other party's access and use of the Service with your unique username,
          password or other appropriate security code. MYVIPASS will have the
          right to control the defense, settlement, adjustment, or compromise of
          any such claims, actions, or proceedings by using counsel selected by
          MYVIPASS.
        </Typography>
      </>
    ),
  },
  {
    title: 'Location of the Service',
    content: (
      <Typography variant="body1">
        The Service makes use of third-party cloud servers hosted in the United
        States and Europe. Those who access or use the Service from other
        jurisdictions do so of their own volition and are entirely responsible
        for compliance with local law. By using the Service, you are consenting
        to have your personal data hosted in the United States. This excludes
        clients who purchase the enterprise plan with on-premises hosting.
      </Typography>
    ),
  },
  {
    title: 'Governing Law; Arbitration; and Class Action/Jury Trial Waiver',
    content: (
      <>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Governing Law
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          myVIPASS is incorporated in Nigeria. You agree that: (a) our Service
          shall be deemed solely based in Nigeria; and (b) the Service shall be
          deemed a passive one that does not give rise to personal jurisdiction
          over us, either specific or general, in jurisdictions other than
          Nigeria. This Agreement shall be governed by the laws of Nigeria,
          without respect to its conflict of laws principles. The application of
          the United Nations Convention on Contracts for the International Sale
          of Goods is expressly excluded.
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          For any dispute with MYVIPASS, you agree to first contact us at{' '}
          <Link href="mailto:support@myvipass.com" sx={{ fontWeight: 600 }}>
            support@myvipass.com
          </Link>{' '}
          and attempt to resolve the dispute with us informally. In the unlikely
          event that MYVIPASS has not been able to resolve a dispute it has with
          you after sixty (60) days, we each agree to resolve any claim,
          dispute, or controversy arising out of or in connection with or
          relating to these Terms, or the breach or alleged breach thereof
          (collectively, "Claims"). Any judgment on the award rendered by the
          arbitrator may be entered in any court of competent jurisdiction.
        </Typography>

        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: 'secondary.main', mb: 1 }}
        >
          Class Action/Jury Trial Waiver
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 700, textTransform: 'uppercase' }}
        >
          WITH RESPECT TO ALL PERSONS AND ENTITIES, REGARDLESS OF WHETHER THEY
          HAVE OBTAINED OR USED THE SERVICE FOR PERSONAL, COMMERCIAL, OR OTHER
          PURPOSES, ALL CLAIMS MUST BE BROUGHT IN THE PARTIES' INDIVIDUAL
          CAPACITY, AND NOT AS A PLAINTIFF OR CLASS MEMBER IN ANY PURPORTED
          CLASS ACTION, COLLECTIVE ACTION, PRIVATE ATTORNEY GENERAL ACTION OR
          OTHER REPRESENTATIVE PROCEEDING. THIS WAIVER APPLIES TO CLASS
          ARBITRATION, AND, UNLESS WE AGREE OTHERWISE, THE ARBITRATOR MAY NOT
          CONSOLIDATE MORE THAN ONE PERSON'S CLAIMS. YOU AGREE THAT, BY ENTERING
          INTO THESE TERMS, YOU AND MYVIPASS ARE EACH WAIVING THE RIGHT TO A
          TRIAL BY JURY OR TO PARTICIPATE IN A CLASS ACTION, COLLECTIVE ACTION,
          PRIVATE ATTORNEY GENERAL ACTION, OR OTHER REPRESENTATIVE PROCEEDING OF
          ANY KIND.
        </Typography>
      </>
    ),
  },
  {
    title: 'Miscellaneous',
    content: (
      <>
        <Box component="ul" sx={{ pl: 3, mb: 0 }}>
          {[
            {
              label: 'Notice and Modifications.',
              text: 'MYVIPASS may provide you with notices, including those regarding changes to terms and conditions, by email, regular mail, or postings on the Service. Notice will be deemed given twenty-four hours after the email is sent unless MYVIPASS is notified that the email address is invalid. MYVIPASS reserves the right to determine the form and means of providing notifications. MYVIPASS may, in its sole discretion, modify or update these Terms from time to time. When we change the Agreement in a material manner, we will update the "last modified" date at the bottom of this page and notify you that material changes have been made. Your continued use of the Service after any such change constitutes your acceptance of the new Terms of Service.',
            },
            {
              label: 'Waiver.',
              text: 'The failure of MYVIPASS to exercise or enforce any right or provision of these Terms will not constitute a waiver of such right or provision. Any waiver of any provision of these Terms will be effective only if in writing and signed by MYVIPASS.',
            },
            {
              label: 'Severability.',
              text: 'If any provision of these Terms is held to be unlawful, void, or for any reason unenforceable, then that provision will be limited or eliminated from these Terms to the minimum extent necessary and will not affect the validity and enforceability of any remaining provisions; except that in the event of unenforceability of the universal Class Action/Jury Trial Waiver, the entire arbitration agreement shall be unenforceable.',
            },
            {
              label: 'Assignment.',
              text: 'These Terms and any rights and licenses granted hereunder, may not be transferred or assigned by you but may be assigned by MYVIPASS without restriction.',
            },
            {
              label: 'Survival.',
              text: 'Upon termination of these Terms, any provision which, by its nature or express terms should survive, shall survive such termination or expiration.',
            },
            {
              label: 'Headings.',
              text: 'The heading references herein are for convenience only, do not constitute a part of these Terms, and will not be deemed to limit or affect any of the provisions hereof.',
            },
            {
              label: 'Entire Agreement.',
              text: 'This, including the agreements incorporated by reference, constitutes the entire agreement between you and MYVIPASS relating to the subject matter herein and will not be modified except in writing, signed by both parties or by a change made by MYVIPASS as set forth in these Terms.',
            },
            {
              label: 'Claims.',
              text: 'YOU AND MYVIPASS AGREE THAT ANY CAUSE OF ACTION ARISING OUT OF OR RELATED TO THE SERVICE MUST COMMENCE WITHIN ONE (1) YEAR AFTER THE CAUSE OF ACTION ACCRUES. OTHERWISE, SUCH CAUSE OF ACTION IS PERMANENTLY BARRED.',
            },
          ].map((item, i) => (
            <Typography key={i} component="li" variant="body1" sx={{ mb: 2 }}>
              <strong>{item.label}</strong> {item.text}
            </Typography>
          ))}
        </Box>
      </>
    ),
  },
  {
    title: 'Disclosures',
    content: (
      <Typography variant="body1">
        The Service is offered by myVIPASS Technologies Ltd; and can be reached
        via email at{' '}
        <Link href="mailto:support@myvipass.com" sx={{ fontWeight: 600 }}>
          support@myvipass.com
        </Link>{' '}
        or by telephone at{' '}
        <Link href="tel:+2348077654312" sx={{ fontWeight: 600 }}>
          +2348077654312
        </Link>{' '}
        or{' '}
        <Link href="tel:+381611806187" sx={{ fontWeight: 600 }}>
          +381611806187
        </Link>
        .
      </Typography>
    ),
  },
]

export default function TermsPage() {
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
                  Terms &{' '}
                  <Box component="span" sx={{ color: '#5E82D8' }}>
                    Conditions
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

        {/* Overview / Introduction */}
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
                Welcome to myVIPASS, otherwise referred to as "Company", "we",
                "us", or "our" in this notice. These Terms of Service govern
                your use of our services (collectively, the "Service"). By using
                our services, you agree to these Terms of Service and accept to
                abide by it. The Service allows you to submit, store, and access
                certain business data and other information related to you, your
                customers/guests/visitors, or your business (collectively, "User
                Data").
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                  mb: 3,
                }}
              >
                This Terms of Service is a legal contract between you, either an
                individual subscriber using our service to manage appointments &
                access of your guests to your private apartment or event, or an
                entity using it in similar fashion ("you" or, collectively with
                other users, "Users") and myVIPASS regarding your use of the
                Service.
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                  mb: 3,
                }}
              >
                By registering for and/or accessing, browsing, using, or
                subscribing to the Service, or by clicking "I Agree," or
                otherwise affirmatively manifesting your intent to be bound by
                these Terms of Service, you signify that you have read,
                understood, and agree to be bound by the following terms,
                including any additional guidelines (collectively, the "Terms"),
                and to the collection and use of your User Data as set forth in
                the myVIPASS{' '}
                <Link href="/privacy" sx={{ fontWeight: 600 }}>
                  Privacy Policy
                </Link>
                .
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                  mb: 3,
                }}
              >
                If you are using or opening an account with myVIPASS on behalf
                of a company, entity, or organization (collectively, the
                "Subscribing Organization") then you represent and warrant that
                you:
              </Typography>
              <Box
                component="ol"
                sx={{
                  pl: 4,
                  mb: 3,
                  '& li': {
                    color: 'text.secondary',
                    fontSize: { xs: '0.95rem', md: '1.05rem' },
                    lineHeight: 1.85,
                    mb: 1,
                  },
                }}
              >
                <li>
                  are an authorized representative of that entity with the
                  authority to bind such entity to these Terms;
                </li>
                <li>have read these Terms;</li>
                <li>understand these Terms; and</li>
                <li>
                  agree to these Terms on behalf of such Subscribing
                  Organization.
                </li>
              </Box>
              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                  mb: 2,
                }}
              >
                Please read these Terms carefully to ensure that you understand
                each provision. This Agreement contains a mandatory individual
                arbitration and class action/jury trial waiver provision that
                requires the use of arbitration on an individual basis to
                resolve disputes, rather than jury trials or class actions.
              </Typography>
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: 'rgba(37, 99, 235, 0.04)',
                  border: '1px solid',
                  borderColor: 'rgba(37, 99, 235, 0.12)',
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: 'primary.main',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                  }}
                >
                  Users with an Enterprise subscription should also read
                  Enterprise Subscription Terms of Service.
                </Typography>
              </Box>
            </MotionBox>
          </Container>
        </Box>

        {/* Terms Sections */}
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

        {/* End of Terms */}
        <Box
          component="section"
          sx={{
            py: { xs: 5, md: 6 },
            bgcolor: '#F8FAFC',
            textAlign: 'center',
          }}
        >
          <Container maxWidth="md">
            <MotionBox
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
            >
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: 'secondary.main',
                  mb: 1.5,
                }}
              >
                End of Terms
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.9rem',
                }}
              >
                If you have questions about these Terms, please contact us at{' '}
                <Link
                  href="mailto:support@myvipass.com"
                  sx={{ fontWeight: 600 }}
                >
                  support@myvipass.com
                </Link>
                .
              </Typography>
            </MotionBox>
          </Container>
        </Box>
      </Box>

      <Footer />
    </Box>
  )
}

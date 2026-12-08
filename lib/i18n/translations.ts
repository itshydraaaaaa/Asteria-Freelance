/**
 * lib/i18n/translations.ts — Multi-Language Support for Tunisian Startup Ecosystem
 *
 * Languages:
 * - English (en): Default international language
 * - Français (fr): Widely spoken in Tunisian business & administration
 * - العربية / تونس (ar): Official language & Tunisian Derja localization
 */

export type SupportedLanguage = 'English' | 'Arabic' | 'French'

export interface TranslationDictionary {
  // Public Navigation
  navHome: string
  navExplore: string
  navFreelancers: string
  navJobs: string
  navHowItWorks: string
  navAbout: string
  navSignIn: string
  navJoinFree: string
  navGetStarted: string
  navDashboard: string
  navPostJob: string

  // Hero Section
  heroBadge: string
  heroHeading1: string
  heroHeading2: string
  heroHeading3: string
  heroSubtitle: string
  heroSearchPlaceholder: string
  heroSearchBtn: string
  heroTrending: string
  heroExploreServices: string
  heroPostProject: string

  // Features
  featEscrowTitle: string
  featEscrowDesc: string
  featKycTitle: string
  featKycDesc: string
  featLocalTitle: string
  featLocalDesc: string
  featTunisiaTitle: string
  featTunisiaDesc: string

  // How It Works Section
  hiwProcess: string
  hiwTitle: string
  hiwSubtitle: string
  step1Title: string
  step1Body: string
  step1Badge: string
  step2Title: string
  step2Body: string
  step2Badge: string
  step3Title: string
  step3Body: string
  step3Badge: string
  stepLabel: string

  // Featured Gigs Section
  featuredServices: string
  featuredTitle: string
  filterAll: string
  startingAt: string
  deliveryDays: string

  // Categories Section
  catBrowseBy: string
  catPopular: string
  catLiveServices: string
  catExploreCat: string

  // Category Names
  catWebDev: string
  catDesign: string
  catDataScience: string
  catMarketing: string
  catMobile: string
  catWriting: string
  catVideoAudio: string
  catBusiness: string

  // Marketplace / Explore Page
  exploreHeaderTag: string
  exploreHeaderTitle: string
  exploreHeaderSubtitle: string
  searchServicesPlaceholder: string
  filterCategories: string
  filterAllCategories: string
  sortBy: string
  sortRelevance: string
  sortPriceLow: string
  sortPriceHigh: string
  sortFastest: string
  noServicesFound: string
  clearFilters: string

  // Freelancers Page
  freelancersHeaderTag: string
  freelancersHeaderTitle: string
  freelancersHeaderSubtitle: string
  searchFreelancersPlaceholder: string

  // Jobs Board Page
  jobsHeaderTag: string
  jobsHeaderTitle: string
  jobsHeaderSubtitle: string
  postJobButton: string

  // Authentication (Login & Register)
  authWelcomeBack: string
  authSignInSubtitle: string
  authEmail: string
  authPassword: string
  authNoAccount: string
  authCreateAccount: string
  authCreateAccountTitle: string
  authCreateAccountSubtitle: string
  authFullName: string
  authRoleClient: string
  authRoleFreelancer: string
  authAgreeTerms: string
  authAlreadyAccount: string

  // Footer
  footerDesc: string
  footerPlatform: string
  footerCompany: string
  footerSupport: string
  footerHelpCenter: string
  footerTerms: string
  footerPrivacy: string
  footerContact: string
  footerRights: string

  // Dashboard Navigation & General
  navOverview: string
  navVerification: string
  navOrders: string
  navMessages: string
  navProfile: string
  navSettings: string
  navBrowseJobs: string
  navMyGigs: string
  navWallet: string
  navAnalytics: string
  navMyJobs: string
  navExploreGigs: string
  navLogout: string
  navAdmin: string

  // Settings Page
  settingsTitle: string
  settingsSubtitle: string
  
  // Section 1: Notifications
  secNotifications: string
  notifNewOrdersTitle: string
  notifNewOrdersDesc: string
  notifMessagesTitle: string
  notifMessagesDesc: string
  notifMarketingTitle: string
  notifMarketingDesc: string
  notifDigestTitle: string
  notifDigestDesc: string
  btnSaveNotifications: string

  // Section 2: Privacy
  secPrivacy: string
  privPublicProfileTitle: string
  privPublicProfileDesc: string
  privShowEarningsTitle: string
  privShowEarningsDesc: string
  btnSavePrivacy: string

  // Section 3: Localization
  secLocalization: string
  langTitle: string
  langDesc: string
  currTitle: string
  currDesc: string
  timezoneTitle: string
  timezoneDesc: string
  btnSavePreferences: string

  // Section 4: Security & Actions
  secAccount: string
  btnSignOut: string
  dangerZone: string
  deleteAccountTitle: string
  deleteAccountDesc: string
  btnDeleteAccount: string

  // Feedback messages
  savedSuccess: string
  saveError: string

  // Dashboard Overview
  dashWelcome: string
  dashChartEmpty: string
  cookieRegion: string
  cookieText: string
  cookiePolicy: string
  cookieEssential: string
  cookieAccept: string
  dashFreelancerWorkspace: string
  dashClientWorkspace: string
  dashFreelancerSubtitle: string
  dashClientSubtitle: string
  dashBrowseOpenJobs: string
  dashPostNewGig: string
  dashExploreFreelancerGigs: string
  dashPostProjectBrief: string
  dashTotalEarnings: string
  dashActiveOrders: string
  dashCompletionRate: string
  dashPublishedGigs: string
  dashTotalEscrowSpent: string
  dashActiveContracts: string
  dashCompletedJobs: string
  dashPostedProjects: string
  dashMonthlyRevenue: string
  dashMonthlyEscrowSpend: string
  dashMonthlyCompletedOrders: string
  dashMonthlyPlacedOrders: string
  dashRecentContracts: string
  dashViewAll: string
  dashNoContracts: string
  dashNoContractsSub: string
  dashColOrderId: string
  dashColParty: string
  dashColService: string
  dashColAmount: string
  dashColStatus: string
  dashColDate: string

  // Wallet
  walletTitle: string
  walletSubtitle: string
  walletAvailableBalance: string
  walletTotalPayouts: string
  walletTotalSpent: string
  walletEscrowLocked: string
  walletActiveContracts: string
  walletOrderActivity: string
  walletOrdersCount: string
  walletNoOrders: string
  walletNoOrdersSub: string
  walletTopUpCard: string
  walletWithdrawEarnings: string
  walletTopUpTitle: string
  walletWithdrawTitle: string
  walletAmountToAdd: string
  walletAmountToWithdraw: string
  walletPayoutMethod: string
  walletCancel: string
  walletPay: string
  walletRequestWithdraw: string

  // Orders
  ordersTitle: string
  ordersSubtitle: string
  ordersExploreGigs: string
  ordersNoActiveOrders: string
  ordersNoActiveOrdersSub: string
  ordersBrowseGigs: string
  ordersColGig: string
  ordersColRole: string
  ordersColEscrow: string
  ordersColStatus: string
  ordersColDate: string
  ordersColActions: string
  ordersRoleClient: string
  ordersRoleFreelancer: string
  ordersContactSeller: string
  ordersContactClient: string
  ordersWorkspace: string

  // Analytics
  analyticsTitle: string
  analyticsSubtitle: string
  analyticsTotalRevenue: string
  analyticsCompletedOrders: string
  analyticsFulfillmentRate: string
  analyticsActiveGigs: string
  analyticsClientRating: string
  analyticsRepeatClients: string
  analyticsEscrowSpent: string
  analyticsSuccessRate: string
  analyticsPostedProjects: string
  analyticsActiveContracts: string
  analyticsUniqueSellers: string
  analyticsRevenueFlow: string
  analyticsContractsVolume: string
  analyticsContractsDesc: string

  // Verification (KYC)
  kycTitle: string
  kycSubtitle: string
  kycStatusApprovedTitle: string
  kycStatusApprovedDesc: string
  kycStatusPendingTitle: string
  kycStatusPendingDesc: string
  kycStatusRejectedTitle: string
  kycStep1: string
  kycStep2: string
  kycFullName: string
  kycDob: string
  kycCountry: string
  kycDocType: string
  kycDocNumber: string
  kycIdFront: string
  kycIdBack: string
  kycSelfie: string
  kycSubmit: string
  kycResubmit: string
  kycSubmitting: string

  // Profile
  profileTitle: string
  profileDetails: string
  profileEdit: string
  profileCancel: string
  profileFullName: string
  profileBio: string
  profileAboutMe: string
  profileNoBio: string
  profileSkills: string
  profileLanguages: string
  profileWebsite: string
  profileHourlyRate: string
  profileLocation: string
  profileSave: string
  profileSaving: string
  profileUpdatedSuccess: string

  // Gigs & Jobs
  gigsTitle: string
  gigsSubtitle: string
  gigsNewGig: string
  gigsNoGigs: string
  gigsNoGigsSub: string
  gigsCreateFirst: string
  gigsDeliveryDays: string
  gigsPreview: string
  gigsEdit: string
  jobsTitle: string
  jobsSubtitle: string
  jobsNewProject: string
  jobsNoJobs: string
  jobsNoJobsSub: string
  jobsPostFirst: string
  jobsApplications: string
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  English: {
    // Public Navigation
    navHome: 'Home',
    navExplore: 'Explore',
    navFreelancers: 'Freelancers',
    navJobs: 'Jobs',
    navHowItWorks: 'How It Works',
    navAbout: 'About',
    navSignIn: 'Sign In',
    navJoinFree: 'Join Free',
    navGetStarted: 'Get Started',
    navDashboard: 'Dashboard',
    navPostJob: 'Post a Job',

    // Hero Section
    heroBadge: 'AF·01 / Freelance marketplace · Ariana, Tunisia',
    heroHeading1: 'Hire the people',
    heroHeading2: 'who build',
    heroHeading3: 'what you imagine.',
    heroSubtitle: 'Verified Tunisian developers, designers and specialists. Your payment waits in escrow until you approve the work.',
    heroSearchPlaceholder: "Search 'Next.js App', 'Figma Design', 'AI Bot'...",
    heroSearchBtn: 'Search',
    heroTrending: 'Trending:',
    heroExploreServices: 'Explore Microjobs',
    heroPostProject: 'Post Job (Client)',

    // Features
    featEscrowTitle: 'Escrow-Protected',
    featEscrowDesc: 'Funds held securely until work is approved',
    featKycTitle: 'KYC-Verified Talent',
    featKycDesc: 'Every freelancer identity-checked before they can bid',
    featLocalTitle: 'Local & Fast',
    featLocalDesc: 'TND payments, built for how Tunisian freelancers and clients actually work',
    featTunisiaTitle: 'Tunisia First',
    featTunisiaDesc: 'Starting local, expanding across MENA',

    // How It Works Section
    hiwProcess: 'Process',
    hiwTitle: 'How It Works',
    hiwSubtitle: 'Three simple steps to get world-class work done.',
    step1Title: 'Post Your Project',
    step1Body: 'Describe what you need, set your budget, and get matched with skilled freelancers fast.',
    step1Badge: 'Post in minutes',
    step2Title: 'Match with Talent',
    step2Body: 'Our matching system surfaces the best-fit freelancers based on skills, ratings, and availability.',
    step2Badge: 'Smart matching',
    step3Title: 'Deliver & Get Paid',
    step3Body: 'Work is delivered, reviewed, and payment released automatically from escrow. Safe, fast, and guaranteed.',
    step3Badge: 'Escrow protected',
    stepLabel: 'STEP',

    // Featured Gigs Section
    featuredServices: 'Services',
    featuredTitle: 'Featured Gigs',
    filterAll: 'All',
    startingAt: 'Starting at',
    deliveryDays: 'days delivery',

    // Categories Section
    catBrowseBy: 'Browse by',
    catPopular: 'Popular Categories',
    catLiveServices: 'live services',
    catExploreCat: 'Explore category',

    // Category Names
    catWebDev: 'Web Development',
    catDesign: 'Design',
    catDataScience: 'Data Science',
    catMarketing: 'Marketing',
    catMobile: 'Mobile',
    catWriting: 'Writing',
    catVideoAudio: 'Video & Audio',
    catBusiness: 'Business',

    // Marketplace / Explore Page
    exploreHeaderTag: 'Marketplace',
    exploreHeaderTitle: 'Explore Services',
    exploreHeaderSubtitle: 'Browse verified microjobs and services from elite Tunisian and MENA freelancers.',
    searchServicesPlaceholder: 'Search services, skills, or tags…',
    filterCategories: 'Categories',
    filterAllCategories: 'All Categories',
    sortBy: 'Sort By',
    sortRelevance: 'Relevance',
    sortPriceLow: 'Price: Low to High',
    sortPriceHigh: 'Price: High to Low',
    sortFastest: 'Fastest Delivery',
    noServicesFound: 'No services match your search.',
    clearFilters: 'Clear Filters',

    // Freelancers Page
    freelancersHeaderTag: 'Talent Directory',
    freelancersHeaderTitle: 'Elite Freelancers',
    freelancersHeaderSubtitle: 'Identity-verified Tunisian developers, designers, and specialists ready to work.',
    searchFreelancersPlaceholder: 'Search by name, skill, or governorate…',

    // Jobs Board Page
    jobsHeaderTag: 'Job Board',
    jobsHeaderTitle: 'Open Projects',
    jobsHeaderSubtitle: 'Active contracts seeking talent with 100% guaranteed escrow funding.',
    postJobButton: '+ Post a Job',

    // Authentication (Login & Register)
    authWelcomeBack: 'Welcome Back',
    authSignInSubtitle: 'Sign in to your Asteria account to continue',
    authEmail: 'Email Address',
    authPassword: 'Password',
    authNoAccount: "Don't have an account?",
    authCreateAccount: 'Create one now',
    authCreateAccountTitle: 'Join Asteria',
    authCreateAccountSubtitle: 'Create your client or freelancer account in 30 seconds',
    authFullName: 'Full Name',
    authRoleClient: 'I want to hire (Client)',
    authRoleFreelancer: 'I want to work (Freelancer)',
    authAgreeTerms: 'By signing up, you agree to our Terms of Service & Privacy Policy.',
    authAlreadyAccount: 'Already have an account?',

    // Footer
    footerDesc: 'The freelance marketplace connecting Tunisian talent with ambitious clients — expanding across the MENA region.',
    footerPlatform: 'Platform',
    footerCompany: 'Company',
    footerSupport: 'Support',
    footerHelpCenter: 'Help Center',
    footerTerms: 'Terms of Service',
    footerPrivacy: 'Privacy Policy',
    footerContact: 'Contact',
    footerRights: 'All rights reserved.',

    // Dashboard Navigation
    navOverview: 'Overview',
    navVerification: 'Verification (KYC)',
    navOrders: 'Orders',
    navMessages: 'Messages',
    navProfile: 'Profile',
    navSettings: 'Settings',
    navBrowseJobs: 'Browse Jobs',
    navMyGigs: 'My Services',
    navWallet: 'Wallet & Payouts',
    navAnalytics: 'Analytics',
    navMyJobs: 'My Posted Jobs',
    navExploreGigs: 'Explore Services',
    navLogout: 'Sign Out',
    navAdmin: 'Admin Governance',

    // Settings Page
    settingsTitle: 'Platform Settings',
    settingsSubtitle: 'Configure your notification preferences, privacy visibility, and regional language & currency.',
    
    secNotifications: 'Notification Alerts',
    notifNewOrdersTitle: 'New Orders',
    notifNewOrdersDesc: 'Receive alerts when a client purchases your service or funds escrow',
    notifMessagesTitle: 'Direct Messages',
    notifMessagesDesc: 'Real-time alerts for project communication and deliverable chats',
    notifMarketingTitle: 'Platform Updates',
    notifMarketingDesc: 'Weekly Tunisian freelancer tips, fee discounts, and feature releases',
    notifDigestTitle: 'Weekly Summary',
    notifDigestDesc: 'Summary of earnings, views, and completed orders sent to your email',
    btnSaveNotifications: 'Save Notifications',

    secPrivacy: 'Privacy & Visibility',
    privPublicProfileTitle: 'Public Marketplace Profile',
    privPublicProfileDesc: 'Allow Tunisian and regional clients to discover your profile in the directory',
    privShowEarningsTitle: 'Display Total Earnings',
    privShowEarningsDesc: 'Showcase your total completed TND contract value on your public profile',
    btnSavePrivacy: 'Save Privacy Settings',

    secLocalization: 'Language & Currency Preferences',
    langTitle: 'Platform Language',
    langDesc: 'Choose your preferred language for navigation, dashboard, and notifications',
    currTitle: 'Display Currency',
    currDesc: 'Display prices, wallet balance, and contract amounts in your preferred currency',
    timezoneTitle: 'Default Timezone',
    timezoneDesc: 'Africa/Tunis (UTC+01:00) — Tunis Standard Time',
    btnSavePreferences: 'Save Preferences',

    secAccount: 'Account Governance',
    btnSignOut: 'Sign Out of Asteria',
    dangerZone: 'Danger Zone',
    deleteAccountTitle: 'Permanently Delete Account',
    deleteAccountDesc: 'Irrevocably deletes your profile, active gigs, and wallet access after settlement',
    btnDeleteAccount: 'Delete Account',

    savedSuccess: 'Preferences Saved Successfully',
    saveError: 'Failed to save settings. Please try again.',

    // Dashboard Overview
    dashWelcome: 'Welcome back',
    cookieRegion: 'Cookie notice',
    cookieText: 'We use essential cookies to keep you signed in and your escrow payments secure.',
    cookiePolicy: 'Privacy policy',
    cookieEssential: 'Essential only',
    cookieAccept: 'Accept all',
    dashChartEmpty: 'Nothing to chart yet. This fills in after your first completed order.',
    dashFreelancerWorkspace: 'Freelancer Workspace',
    dashClientWorkspace: 'Client Workspace',
    dashFreelancerSubtitle: 'Offer your custom services, manage incoming orders, and browse open client projects.',
    dashClientSubtitle: 'Post new project briefs, explore top MENA freelancer services, and manage your escrow orders.',
    dashBrowseOpenJobs: 'Browse Open Jobs',
    dashPostNewGig: 'Post a New Gig',
    dashExploreFreelancerGigs: 'Explore Freelancer Gigs',
    dashPostProjectBrief: 'Post a Project Brief',
    dashTotalEarnings: 'Total Earnings',
    dashActiveOrders: 'Active Orders',
    dashCompletionRate: 'Completion Rate',
    dashPublishedGigs: 'Published Gigs',
    dashTotalEscrowSpent: 'Total Escrow Spent',
    dashActiveContracts: 'Active Contracts',
    dashCompletedJobs: 'Completed Jobs',
    dashPostedProjects: 'Posted Projects',
    dashMonthlyRevenue: 'Monthly Revenue (TND)',
    dashMonthlyEscrowSpend: 'Monthly Escrow Spend (TND)',
    dashMonthlyCompletedOrders: 'Monthly Orders Completed',
    dashMonthlyPlacedOrders: 'Monthly Orders Placed',
    dashRecentContracts: 'Recent Contracts & Orders',
    dashViewAll: 'View All',
    dashNoContracts: 'No contracts found yet.',
    dashNoContractsSub: 'Start browsing jobs or post a service to begin transacting.',
    dashColOrderId: 'Order ID',
    dashColParty: 'Party',
    dashColService: 'Service / Project',
    dashColAmount: 'Amount',
    dashColStatus: 'Status',
    dashColDate: 'Date',

    // Wallet
    walletTitle: 'My Wallet',
    walletSubtitle: 'Escrow balances, payouts, and ledger transactions',
    walletAvailableBalance: 'Available Balance',
    walletTotalPayouts: 'Total Payouts (88%)',
    walletTotalSpent: 'Total Spent',
    walletEscrowLocked: 'Escrow Locked',
    walletActiveContracts: 'Active Contracts',
    walletOrderActivity: 'Order & Escrow Activity',
    walletOrdersCount: 'orders',
    walletNoOrders: 'No orders yet.',
    walletNoOrdersSub: 'Start contracts on Asteria to see your transaction history.',
    walletTopUpCard: 'Top Up with Card / Stripe',
    walletWithdrawEarnings: 'Withdraw Earnings',
    walletTopUpTitle: 'Top Up Wallet',
    walletWithdrawTitle: 'Request Withdrawal',
    walletAmountToAdd: 'Amount to Add (TND) *',
    walletAmountToWithdraw: 'Withdrawal Amount (TND) *',
    walletPayoutMethod: 'Payout Method *',
    walletCancel: 'Cancel',
    walletPay: 'Pay',
    walletRequestWithdraw: 'Submit Withdrawal',

    // Orders
    ordersTitle: 'My Orders',
    ordersSubtitle: 'Track active orders, workspace deliverables, and direct client/seller chats',
    ordersExploreGigs: 'Explore Gigs',
    ordersNoActiveOrders: 'No Active Orders Yet',
    ordersNoActiveOrdersSub: 'Place an order on any gig or negotiate a custom offer in messages to see your active escrow workspace here.',
    ordersBrowseGigs: 'Browse Marketplace Gigs',
    ordersColGig: 'Gig Service',
    ordersColRole: 'Role',
    ordersColEscrow: 'Escrow Amount',
    ordersColStatus: 'Status',
    ordersColDate: 'Date',
    ordersColActions: 'Actions',
    ordersRoleClient: 'Client (Buyer)',
    ordersRoleFreelancer: 'Freelancer',
    ordersContactSeller: 'Contact Seller',
    ordersContactClient: 'Contact Client',
    ordersWorkspace: 'Workspace',

    // Analytics
    analyticsTitle: 'Workspace Analytics',
    analyticsSubtitle: 'Live performance metrics computed from your contracts',
    analyticsTotalRevenue: 'Total Revenue',
    analyticsCompletedOrders: 'Completed Orders',
    analyticsFulfillmentRate: 'Fulfillment Rate',
    analyticsActiveGigs: 'Active Gigs',
    analyticsClientRating: 'Client Rating',
    analyticsRepeatClients: 'Repeat Clients',
    analyticsEscrowSpent: 'Escrow Spent',
    analyticsSuccessRate: 'Success Rate',
    analyticsPostedProjects: 'Posted Projects',
    analyticsActiveContracts: 'Active Contracts',
    analyticsUniqueSellers: 'Unique Sellers',
    analyticsRevenueFlow: 'Actual financial flow from delivered milestones',
    analyticsContractsVolume: 'Contracts Volume',
    analyticsContractsDesc: 'Total orders processed per month',

    // Verification (KYC)
    kycTitle: 'Identity Verification (KYC)',
    kycSubtitle: 'Verify your official identity to unlock verified freelancer badge, higher limits, and platform trust.',
    kycStatusApprovedTitle: 'Identity Verified',
    kycStatusApprovedDesc: 'Your official documents have been verified by Asteria Administration. Your account holds full verified status.',
    kycStatusPendingTitle: 'Verification Under Admin Review',
    kycStatusPendingDesc: 'Your identity documents were submitted and are currently pending review in the Master Admin panel.',
    kycStatusRejectedTitle: 'Verification Request Rejected',
    kycStep1: '1. Personal Information',
    kycStep2: '2. Upload Document Photos (Scanned & Verified)',
    kycFullName: 'Full Legal Name *',
    kycDob: 'Date of Birth *',
    kycCountry: 'Country of Residence *',
    kycDocType: 'Document Type *',
    kycDocNumber: 'Document ID Number *',
    kycIdFront: 'ID Front Side',
    kycIdBack: 'ID Back Side',
    kycSelfie: 'Selfie Verification',
    kycSubmit: 'Submit Verification Request',
    kycResubmit: 'Update & Resubmit Verification',
    kycSubmitting: 'Submitting Verification...',

    // Profile
    profileTitle: 'Profile Settings',
    profileDetails: 'Profile Details',
    profileEdit: 'Edit Profile',
    profileCancel: 'Cancel',
    profileFullName: 'Full Name',
    profileBio: 'Bio',
    profileAboutMe: 'About Me',
    profileNoBio: 'No bio provided.',
    profileSkills: 'Skills',
    profileLanguages: 'Languages',
    profileWebsite: 'Website',
    profileHourlyRate: 'Hourly Rate',
    profileLocation: 'Location',
    profileSave: 'Save Profile',
    profileSaving: 'Saving...',
    profileUpdatedSuccess: 'Profile updated successfully!',

    // Gigs & Jobs
    gigsTitle: 'My Gigs',
    gigsSubtitle: 'active services listed in marketplace',
    gigsNewGig: 'New Gig',
    gigsNoGigs: 'No gigs published yet',
    gigsNoGigsSub: 'Create your service listings and start receiving orders from clients across Tunisia and MENA.',
    gigsCreateFirst: 'Create Your First Gig',
    gigsDeliveryDays: 'd delivery',
    gigsPreview: 'Preview',
    gigsEdit: 'Edit',
    jobsTitle: 'My Posted Jobs & Applications',
    jobsSubtitle: 'Manage your job listings, review freelancer proposals, compare bids and portfolios, and hire your talent into secure escrow.',
    jobsNewProject: 'Post New Project',
    jobsNoJobs: 'No Posted Projects Yet',
    jobsNoJobsSub: 'Publish a project brief to receive proposals and competitive bids from top verified freelancers across Tunisia.',
    jobsPostFirst: 'Post Your First Job',
    jobsApplications: 'applications',
  },

  French: {
    // Public Navigation
    navHome: 'Accueil',
    navExplore: 'Explorer',
    navFreelancers: 'Freelances',
    navJobs: 'Missions',
    navHowItWorks: 'Fonctionnement',
    navAbout: 'À propos',
    navSignIn: 'Connexion',
    navJoinFree: 'Rejoindre',
    navGetStarted: 'Commencer',
    navDashboard: 'Tableau de bord',
    navPostJob: 'Publier une mission',

    // Hero Section
    heroBadge: 'AF·01 / Marketplace freelance · Ariana, Tunisie',
    heroHeading1: 'Recrutez ceux',
    heroHeading2: 'qui construisent',
    heroHeading3: 'ce que vous imaginez.',
    heroSubtitle: 'Développeurs, designers et experts tunisiens vérifiés. Votre paiement reste sous séquestre jusqu’à votre validation.',
    heroSearchPlaceholder: 'Rechercher Next.js, Design Figma, Bot IA...',
    heroSearchBtn: 'Rechercher',
    heroTrending: 'Tendances :',
    heroExploreServices: 'Explorer les services',
    heroPostProject: 'Publier un projet',

    // Features
    featEscrowTitle: 'Séquestre Sécurisé',
    featEscrowDesc: 'Fonds bloqués en toute sécurité jusqu’à validation du travail',
    featKycTitle: 'Talents Vérifiés KYC',
    featKycDesc: 'Identité vérifiée pour chaque freelance avant toute candidature',
    featLocalTitle: 'Local & Rapide',
    featLocalDesc: 'Paiements en TND adaptés au marché tunisien et aux virements locaux',
    featTunisiaTitle: 'La Tunisie d’abord',
    featTunisiaDesc: 'Conçu en Tunisie, rayonnant sur toute la région MENA',

    // How It Works Section
    hiwProcess: 'Processus',
    hiwTitle: 'Comment ça fonctionne',
    hiwSubtitle: 'Trois étapes simples pour réaliser vos projets avec succès.',
    step1Title: 'Publiez votre projet',
    step1Body: 'Décrivez vos besoins, fixez votre budget et recevez rapidement des propositions d’experts qualifiés.',
    step1Badge: 'En quelques minutes',
    step2Title: 'Choisissez votre freelance',
    step2Body: 'Notre système vous propose les meilleurs profils en fonction de leurs compétences et évaluations.',
    step2Badge: 'Sélection intelligente',
    step3Title: 'Livraison & Paiement garanti',
    step3Body: 'Le travail est livré, validé, et les fonds de séquestre sont débloqués en toute sécurité.',
    step3Badge: 'Séquestre garanti',
    stepLabel: 'ÉTAPE',

    // Featured Gigs Section
    featuredServices: 'Services',
    featuredTitle: 'Services à la une',
    filterAll: 'Tous',
    startingAt: 'À partir de',
    deliveryDays: 'jours de livraison',

    // Categories Section
    catBrowseBy: 'Parcourir par',
    catPopular: 'Catégories populaires',
    catLiveServices: 'services disponibles',
    catExploreCat: 'Explorer la catégorie',

    // Category Names
    catWebDev: 'Développement Web',
    catDesign: 'Design & Graphisme',
    catDataScience: 'Data Science & IA',
    catMarketing: 'Marketing Digital',
    catMobile: 'Applications Mobiles',
    catWriting: 'Rédaction & Traduction',
    catVideoAudio: 'Vidéo & Audio',
    catBusiness: 'Gestion & Conseil',

    // Marketplace / Explore Page
    exploreHeaderTag: 'Place de marché',
    exploreHeaderTitle: 'Explorer les services',
    exploreHeaderSubtitle: 'Découvrez les micro-services des meilleurs freelances en Tunisie et MENA.',
    searchServicesPlaceholder: 'Rechercher des services, compétences, tags…',
    filterCategories: 'Catégories',
    filterAllCategories: 'Toutes les catégories',
    sortBy: 'Trier par',
    sortRelevance: 'Pertinence',
    sortPriceLow: 'Prix : Croissant',
    sortPriceHigh: 'Prix : Décroissant',
    sortFastest: 'Livraison la plus rapide',
    noServicesFound: 'Aucun service ne correspond à votre recherche.',
    clearFilters: 'Réinitialiser les filtres',

    // Freelancers Page
    freelancersHeaderTag: 'Annuaire des talents',
    freelancersHeaderTitle: 'Freelances d’élite',
    freelancersHeaderSubtitle: 'Développeurs, designers et spécialistes tunisiens vérifiés prêts à intervenir.',
    searchFreelancersPlaceholder: 'Rechercher par nom, compétence, ou gouvernorat…',

    // Jobs Board Page
    jobsHeaderTag: 'Missions & Projets',
    jobsHeaderTitle: 'Projets ouverts',
    jobsHeaderSubtitle: 'Missions actives avec financement sous séquestre 100% garanti.',
    postJobButton: '+ Publier une mission',

    // Authentication (Login & Register)
    authWelcomeBack: 'Bon retour parmi nous',
    authSignInSubtitle: 'Connectez-vous à votre compte Asteria pour continuer',
    authEmail: 'Adresse email',
    authPassword: 'Mot de passe',
    authNoAccount: 'Vous n’avez pas de compte ?',
    authCreateAccount: 'Inscrivez-vous maintenant',
    authCreateAccountTitle: 'Rejoindre Asteria',
    authCreateAccountSubtitle: 'Créez votre compte client ou freelance en 30 secondes',
    authFullName: 'Nom complet',
    authRoleClient: 'Je souhaite recruter (Client)',
    authRoleFreelancer: 'Je souhaite travailler (Freelance)',
    authAgreeTerms: 'En vous inscrivant, vous acceptez nos Conditions d’utilisation et notre Politique de confidentialité.',
    authAlreadyAccount: 'Vous avez déjà un compte ?',

    // Footer
    footerDesc: 'La marketplace freelance reliant les talents tunisiens aux entreprises ambitieuses — en Tunisie et dans toute la région MENA.',
    footerPlatform: 'Plateforme',
    footerCompany: 'Entreprise',
    footerSupport: 'Assistance',
    footerHelpCenter: 'Centre d’aide',
    footerTerms: 'Conditions d’utilisation',
    footerPrivacy: 'Politique de confidentialité',
    footerContact: 'Contactez-nous',
    footerRights: 'Tous droits réservés.',

    // Dashboard Navigation
    navOverview: 'Vue d’ensemble',
    navVerification: 'Vérification (KYC)',
    navOrders: 'Commandes',
    navMessages: 'Messagerie',
    navProfile: 'Profil',
    navSettings: 'Paramètres',
    navBrowseJobs: 'Consulter les missions',
    navMyGigs: 'Mes services',
    navWallet: 'Portefeuille & Retraits',
    navAnalytics: 'Statistiques',
    navMyJobs: 'Mes offres publiées',
    navExploreGigs: 'Explorer les services',
    navLogout: 'Se déconnecter',
    navAdmin: 'Administration',

    // Settings Page
    settingsTitle: 'Paramètres de la Plateforme',
    settingsSubtitle: 'Configurez vos notifications, la visibilité de votre profil ainsi que votre langue et devise préférées.',
    
    secNotifications: 'Alertes & Notifications',
    notifNewOrdersTitle: 'Nouvelles commandes',
    notifNewOrdersDesc: 'Recevez une notification lorsqu’un client passe commande ou alimente l’escrow',
    notifMessagesTitle: 'Messages directs',
    notifMessagesDesc: 'Alertes instantanées pour les discussions et livraisons de projets',
    notifMarketingTitle: 'Nouveautés Asteria',
    notifMarketingDesc: 'Conseils pour freelances en Tunisie, promotions et mises à jour',
    notifDigestTitle: 'Récapitulatif hebdomadaire',
    notifDigestDesc: 'Résumé de vos revenus et commandes envoyé chaque semaine par email',
    btnSaveNotifications: 'Enregistrer les notifications',

    secPrivacy: 'Confidentialité & Visibilité',
    privPublicProfileTitle: 'Profil public visible',
    privPublicProfileDesc: 'Permettre aux clients tunisiens et internationaux de vous trouver',
    privShowEarningsTitle: 'Afficher les revenus cumulés',
    privShowEarningsDesc: 'Afficher le total des gains en dinars tunisiens sur votre profil',
    btnSavePrivacy: 'Enregistrer la confidentialité',

    secLocalization: 'Langue & Devise',
    langTitle: 'Langue de l’interface',
    langDesc: 'Sélectionnez la langue d’affichage du tableau de bord et des menus',
    currTitle: 'Devise par défaut',
    currDesc: 'Afficher les prix et soldes dans votre monnaie locale',
    timezoneTitle: 'Fuseau horaire',
    timezoneDesc: 'Africa/Tunis (UTC+01:00) — Heure normale de Tunisie',
    btnSavePreferences: 'Enregistrer les préférences',

    secAccount: 'Gestion du compte',
    btnSignOut: 'Déconnexion',
    dangerZone: 'Zone dangereuse',
    deleteAccountTitle: 'Supprimer définitivement le compte',
    deleteAccountDesc: 'Supprime définitivement votre compte, services et historique après clôture',
    btnDeleteAccount: 'Supprimer le compte',

    savedSuccess: 'Paramètres enregistrés avec succès',
    saveError: 'Erreur lors de l’enregistrement. Veuillez réessayer.',

    // Dashboard Overview
    dashWelcome: 'Bon retour',
    cookieRegion: 'Avis sur les cookies',
    cookieText: 'Nous utilisons des cookies essentiels pour garder votre session ouverte et sécuriser vos paiements en séquestre.',
    cookiePolicy: 'Politique de confidentialité',
    cookieEssential: 'Essentiels seulement',
    cookieAccept: 'Tout accepter',
    dashChartEmpty: 'Rien à afficher pour l’instant. Le graphique se remplit après votre première commande terminée.',
    dashFreelancerWorkspace: 'Espace Freelance',
    dashClientWorkspace: 'Espace Client',
    dashFreelancerSubtitle: 'Gérez vos services, traitez les commandes entrantes et postulez aux projets ouverts.',
    dashClientSubtitle: 'Publiez vos besoins de projets, explorez les services d’experts et gérez vos paiements séquestrés.',
    dashBrowseOpenJobs: 'Explorer les missions',
    dashPostNewGig: 'Nouveau microservice',
    dashExploreFreelancerGigs: 'Explorer les services',
    dashPostProjectBrief: 'Publier un projet',
    dashTotalEarnings: 'Revenus totaux',
    dashActiveOrders: 'Commandes en cours',
    dashCompletionRate: 'Taux de complétion',
    dashPublishedGigs: 'Microservices actifs',
    dashTotalEscrowSpent: 'Escrow total dépensé',
    dashActiveContracts: 'Contrats en cours',
    dashCompletedJobs: 'Projets terminés',
    dashPostedProjects: 'Projets publiés',
    dashMonthlyRevenue: 'Revenus mensuels (TND)',
    dashMonthlyEscrowSpend: 'Dépenses séquestrées (TND)',
    dashMonthlyCompletedOrders: 'Commandes terminées',
    dashMonthlyPlacedOrders: 'Commandes passées',
    dashRecentContracts: 'Contrats & Commandes Récents',
    dashViewAll: 'Voir tout',
    dashNoContracts: 'Aucun contrat pour le moment.',
    dashNoContractsSub: 'Parcourez les offres ou publiez un service pour commencer.',
    dashColOrderId: 'N° Commande',
    dashColParty: 'Partenaire',
    dashColService: 'Service / Projet',
    dashColAmount: 'Montant',
    dashColStatus: 'Statut',
    dashColDate: 'Date',

    // Wallet
    walletTitle: 'Mon Portefeuille',
    walletSubtitle: 'Soldes séquestrés, virements et historique certifié des transactions',
    walletAvailableBalance: 'Solde disponible',
    walletTotalPayouts: 'Total versé (88%)',
    walletTotalSpent: 'Total dépensé',
    walletEscrowLocked: 'Bloqué sous séquestre',
    walletActiveContracts: 'Contrats actifs',
    walletOrderActivity: 'Activité des commandes & Escrow',
    walletOrdersCount: 'commandes',
    walletNoOrders: 'Aucune commande enregistrée.',
    walletNoOrdersSub: 'Démarrez des contrats sur Asteria pour afficher l’historique des transactions.',
    walletTopUpCard: 'Recharger par carte / Stripe',
    walletWithdrawEarnings: 'Demander un retrait',
    walletTopUpTitle: 'Recharger le portefeuille',
    walletWithdrawTitle: 'Demande de retrait',
    walletAmountToAdd: 'Montant à ajouter (TND) *',
    walletAmountToWithdraw: 'Montant à retirer (TND) *',
    walletPayoutMethod: 'Mode de versement *',
    walletCancel: 'Annuler',
    walletPay: 'Payer',
    walletRequestWithdraw: 'Valider le retrait',

    // Orders
    ordersTitle: 'Mes Commandes',
    ordersSubtitle: 'Suivi des commandes actives, des livrables et échanges en direct',
    ordersExploreGigs: 'Explorer les services',
    ordersNoActiveOrders: 'Aucune commande active',
    ordersNoActiveOrdersSub: 'Commandez un service ou convenez d’une offre personnalisée pour ouvrir votre espace de travail.',
    ordersBrowseGigs: 'Explorer le catalogue',
    ordersColGig: 'Service / Mission',
    ordersColRole: 'Rôle',
    ordersColEscrow: 'Montant sous séquestre',
    ordersColStatus: 'Statut',
    ordersColDate: 'Date',
    ordersColActions: 'Actions',
    ordersRoleClient: 'Client (Acheteur)',
    ordersRoleFreelancer: 'Freelance',
    ordersContactSeller: 'Contacter le freelance',
    ordersContactClient: 'Contacter le client',
    ordersWorkspace: 'Espace de travail',

    // Analytics
    analyticsTitle: 'Statistiques & Performances',
    analyticsSubtitle: 'Indicateurs en temps réel calculés à partir de vos contrats',
    analyticsTotalRevenue: 'Revenus totaux',
    analyticsCompletedOrders: 'Commandes livrées',
    analyticsFulfillmentRate: 'Taux de succès',
    analyticsActiveGigs: 'Services actifs',
    analyticsClientRating: 'Note clients',
    analyticsRepeatClients: 'Clients fidèles',
    analyticsEscrowSpent: 'Dépenses sous séquestre',
    analyticsSuccessRate: 'Taux de libération',
    analyticsPostedProjects: 'Projets publiés',
    analyticsActiveContracts: 'Contrats en cours',
    analyticsUniqueSellers: 'Freelances engagés',
    analyticsRevenueFlow: 'Flux financier réel issu des livrables validés',
    analyticsContractsVolume: 'Volume de contrats',
    analyticsContractsDesc: 'Nombre total de commandes traitées par mois',

    // Verification (KYC)
    kycTitle: 'Vérification d’Identité (KYC)',
    kycSubtitle: 'Vérifiez votre identité officielle pour obtenir le badge freelance vérifié et renforcer la confiance.',
    kycStatusApprovedTitle: 'Identité Vérifiée',
    kycStatusApprovedDesc: 'Vos documents officiels ont été validés par l’administration Asteria. Votre compte est certifié.',
    kycStatusPendingTitle: 'Vérification en cours d’examen',
    kycStatusPendingDesc: 'Vos pièces d’identité ont été transmises et sont actuellement examinées par notre équipe.',
    kycStatusRejectedTitle: 'Demande de vérification refusée',
    kycStep1: '1. Informations Personnelles',
    kycStep2: '2. Téléchargement des Documents (Photo nette)',
    kycFullName: 'Nom complet officiel *',
    kycDob: 'Date de naissance *',
    kycCountry: 'Pays de résidence *',
    kycDocType: 'Type de document *',
    kycDocNumber: 'Numéro de document *',
    kycIdFront: 'Recto du document',
    kycIdBack: 'Verso du document',
    kycSelfie: 'Selfie de vérification',
    kycSubmit: 'Soumettre la vérification',
    kycResubmit: 'Mettre à jour & renvoyer',
    kycSubmitting: 'Envoi en cours...',

    // Profile
    profileTitle: 'Paramètres du Profil',
    profileDetails: 'Détails du Profil',
    profileEdit: 'Modifier le profil',
    profileCancel: 'Annuler',
    profileFullName: 'Nom complet',
    profileBio: 'Biographie',
    profileAboutMe: 'À propos de moi',
    profileNoBio: 'Aucune description renseignée.',
    profileSkills: 'Compétences',
    profileLanguages: 'Langues parlées',
    profileWebsite: 'Site web ou Portfolio',
    profileHourlyRate: 'Tarif horaire',
    profileLocation: 'Localisation (Gouvernorat)',
    profileSave: 'Enregistrer le profil',
    profileSaving: 'Enregistrement...',
    profileUpdatedSuccess: 'Profil mis à jour avec succès !',

    // Gigs & Jobs
    gigsTitle: 'Mes Microservices',
    gigsSubtitle: 'services en ligne sur la plateforme',
    gigsNewGig: 'Nouveau service',
    gigsNoGigs: 'Aucun service publié pour le moment',
    gigsNoGigsSub: 'Créez vos offres pour recevoir des commandes de clients en Tunisie et dans la région MENA.',
    gigsCreateFirst: 'Créer mon premier service',
    gigsDeliveryDays: 'j de livraison',
    gigsPreview: 'Aperçu',
    gigsEdit: 'Modifier',
    jobsTitle: 'Mes Projets Publiés & Candidatures',
    jobsSubtitle: 'Gérez vos projets, étudiez les propositions des freelances et engagez vos talents sous séquestre sécurisé.',
    jobsNewProject: 'Publier un projet',
    jobsNoJobs: 'Aucun projet publié pour le moment',
    jobsNoJobsSub: 'Publiez un cahier des charges pour recevoir des devis compétitifs des meilleurs freelances en Tunisie.',
    jobsPostFirst: 'Publier mon premier projet',
    jobsApplications: 'candidatures',
  },

  Arabic: {
    // Public Navigation
    navHome: 'الصفحة الأولى',
    navExplore: 'اكتشف',
    navFreelancers: 'الفريلانسرز',
    navJobs: 'البروجيات',
    navHowItWorks: 'كيفاش تخدم',
    navAbout: 'شكون احنا',
    navSignIn: 'ادخل لحسابك',
    navJoinFree: 'سجّل بلاش',
    navGetStarted: 'ابدا توّا',
    navDashboard: 'الداشبورد',
    navPostJob: 'حطّ بروجي',

    // Hero Section
    heroBadge: 'AF·01 / أستيريا فريلانس · أريانة، تونس',
    heroHeading1: 'خدّم الناس',
    heroHeading2: 'اللي يبنيو',
    heroHeading3: 'اللي تتخيّلو.',
    heroSubtitle: 'ديفلوبرز، ديزاينرز وخبراء توانسة، الكل متحققين من هويتهم. فلوسك تقعد محفوظة في الضمان لين توافق على الخدمة.',
    heroSearchPlaceholder: "لوّج على 'تطبيق Next.js'، 'ديزاين Figma'، 'بوت AI'...",
    heroSearchBtn: 'لوّج',
    heroTrending: 'اللي ماشي توّا:',
    heroExploreServices: 'شوف الخدمات',
    heroPostProject: 'حطّ بروجي جديد',

    // Features
    featEscrowTitle: 'فلوسك في الضمان',
    featEscrowDesc: 'الفلوس ما تخرجش للفريلانسر كان كي توافق على الخدمة',
    featKycTitle: 'فريلانسرز متحققين (CIN)',
    featKycDesc: 'كل فريلانسر نثبتو في هويتو قبل ما يقدّم على أي بروجي',
    featLocalTitle: 'خلاص بالدينار',
    featLocalDesc: 'تخلّص وتقبض بالدينار التونسي، بطرق الخلاص اللي تستعملهم في تونس',
    featTunisiaTitle: 'تونس قبل كل شي',
    featTunisiaDesc: 'منصة تونسية، نبداو من هنا وبعد نوسعو للمغرب العربي',

    // How It Works Section
    hiwProcess: 'كيفاش تخدم',
    hiwTitle: 'كيفاش تمشي المنصة',
    hiwSubtitle: 'ثلاثة خطوات، وخدمتك تتعمل وفلوسك في الأمان.',
    step1Title: 'حطّ بروجيك ولا اطلب خدمة',
    step1Body: 'قول شنوّة تحب، قدّاش البودجي متاعك بالدينار، وتجيك عروض من فريلانسرز توانسة.',
    step1Badge: 'في دقايق',
    step2Title: 'اختار الفريلانسر اللي يناسبك',
    step2Body: 'قارن العروض والبروفايلات المتحققة بالكارطة، واختار اللي يعجبك.',
    step2Badge: 'اختيار مضمون',
    step3Title: 'استلم خدمتك والفلوس محفوظة',
    step3Body: 'فلوسك تقعد في الضمان، وما تتحوّلش للفريلانسر كان بعد ما تشوف الخدمة وتوافق عليها.',
    step3Badge: 'فلوسك محمية',
    stepLabel: 'الخطوة',

    // Featured Gigs Section
    featuredServices: 'الخدمات',
    featuredTitle: 'خدمات مختارة',
    filterAll: 'الكل',
    startingAt: 'من',
    deliveryDays: 'أيام باش يسلّم',

    // Categories Section
    catBrowseBy: 'لوّج حسب',
    catPopular: 'المجالات اللي عليها الطلب',
    catLiveServices: 'خدمة متوفرة',
    catExploreCat: 'شوف المجال',

    // Category Names
    catWebDev: 'سيتات وبرمجة',
    catDesign: 'ديزاين وغرافيك',
    catDataScience: 'داتا وذكاء اصطناعي',
    catMarketing: 'ماركوتينغ ديجيتال',
    catMobile: 'تطبيقات موبايل',
    catWriting: 'كتابة وترجمة',
    catVideoAudio: 'فيديو وصوت',
    catBusiness: 'بزنس واستشارات',

    // Marketplace / Explore Page
    exploreHeaderTag: 'سوق الخدمات',
    exploreHeaderTitle: 'شوف الخدمات',
    exploreHeaderSubtitle: 'خدمات من أحسن الديفلوبرز والديزاينرز في تونس، وفلوسك في الضمان.',
    searchServicesPlaceholder: 'لوّج على خدمة، مهارة ولا تاغ…',
    filterCategories: 'المجالات',
    filterAllCategories: 'المجالات الكل',
    sortBy: 'رتّب حسب',
    sortRelevance: 'الأقرب للي تلوّج عليه',
    sortPriceLow: 'السوم: من الرخيص للغالي',
    sortPriceHigh: 'السوم: من الغالي للرخيص',
    sortFastest: 'الأسرع في التسليم',
    noServicesFound: 'ما لقينا حتى خدمة كيما تلوّج.',
    clearFilters: 'نحّي الفلاتر',

    // Freelancers Page
    freelancersHeaderTag: 'الفريلانسرز',
    freelancersHeaderTitle: 'أحسن الفريلانسرز',
    freelancersHeaderSubtitle: 'ديفلوبرز، ديزاينرز ومحترفين متحققين بالكارطة (CIN)، حاضرين يخدمو.',
    searchFreelancersPlaceholder: 'لوّج بالإسم، المهارة ولا الولاية…',

    // Jobs Board Page
    jobsHeaderTag: 'بروجيات',
    jobsHeaderTitle: 'البروجيات المتاحة',
    jobsHeaderSubtitle: 'بروجيات حقيقية، وفلوسها محطوطة في الضمان.',
    postJobButton: '+ حطّ بروجي جديد',

    // Authentication (Login & Register)
    authWelcomeBack: 'مرحبا بيك من جديد',
    authSignInSubtitle: 'ادخل لحسابك في أستيريا باش تكمّل',
    authEmail: 'الإيميل',
    authPassword: 'كلمة السر',
    authNoAccount: 'ما عندكش حساب؟',
    authCreateAccount: 'اعمل حساب توّا',
    authCreateAccountTitle: 'سجّل في أستيريا',
    authCreateAccountSubtitle: 'اعمل حسابك كصاحب بروجي ولا كفريلانسر في 30 ثانية',
    authFullName: 'الإسم واللقب',
    authRoleClient: 'نحب نخدّم ناس (صاحب بروجي)',
    authRoleFreelancer: 'نحب نخدم فريلانس',
    authAgreeTerms: 'كي تسجّل، راك موافق على شروط الاستعمال وسياسة الخصوصية.',
    authAlreadyAccount: 'عندك حساب؟',

    // Footer
    footerDesc: 'منصة فريلانس تونسية تجمع أحسن المواهب مع الشركات وأصحاب البروجيات، والفلوس محمية بالدينار.',
    footerPlatform: 'المنصة',
    footerCompany: 'احنا',
    footerSupport: 'المساعدة',
    footerHelpCenter: 'نعاونوك',
    footerTerms: 'شروط الاستعمال',
    footerPrivacy: 'الخصوصية',
    footerContact: 'كلّمنا',
    footerRights: 'الحقوق الكل محفوظة.',

    // Dashboard Navigation
    navOverview: 'الملخص',
    navVerification: 'تثبيت الهوية (CIN)',
    navOrders: 'الطلبات والكونترات',
    navMessages: 'الميساجات',
    navProfile: 'البروفايل',
    navSettings: 'الإعدادات',
    navBrowseJobs: 'شوف البروجيات',
    navMyGigs: 'الخدمات متاعي',
    navWallet: 'المحفظة والسحب (TND)',
    navAnalytics: 'الأرقام والمداخيل',
    navMyJobs: 'البروجيات متاعي',
    navExploreGigs: 'شوف الخدمات',
    navLogout: 'اخرج',
    navAdmin: 'الإدارة',

    // Settings Page
    settingsTitle: 'الإعدادات',
    settingsSubtitle: 'تحكّم في النوتيفيكاسيونات، الخصوصية، اللغة والعملة.',
    
    secNotifications: 'النوتيفيكاسيونات',
    notifNewOrdersTitle: 'طلبات جديدة',
    notifNewOrdersDesc: 'يجيك تنبيه كي حد يطلب خدمة ولا يحط فلوس في الضمان',
    notifMessagesTitle: 'الميساجات',
    notifMessagesDesc: 'تنبيه كي يجيك ميساج ولا تتسلّم خدمة',
    notifMarketingTitle: 'أخبار المنصة والبروموات',
    notifMarketingDesc: 'نصائح للفريلانسرز في تونس، تخفيضات في الكوميسيون وحاجات جديدة',
    notifDigestTitle: 'ملخص كل أسبوع',
    notifDigestDesc: 'كل أسبوع يجيك على الإيميل ملخص المداخيل والنشاط متاعك',
    btnSaveNotifications: 'سجّل النوتيفيكاسيونات',

    secPrivacy: 'الخصوصية وشكون يشوفك',
    privPublicProfileTitle: 'البروفايل يتشاف للناس الكل',
    privPublicProfileDesc: 'الشركات وأصحاب البروجيات في تونس ينجمو يلقاوك ويطلبو منك خدمة',
    privShowEarningsTitle: 'ورّي المداخيل',
    privShowEarningsDesc: 'ورّي قدّاش خدمت بالدينار في البروفايل العام متاعك',
    btnSavePrivacy: 'سجّل الخصوصية',

    secLocalization: 'اللغة والعملة',
    langTitle: 'لغة المنصة',
    langDesc: 'اختار اللغة اللي تحب تستعمل بيها المنصة',
    currTitle: 'العملة',
    currDesc: 'الأسوام، رصيد المحفظة وفلوس الضمان يتورّاو بالعملة اللي تختارها',
    timezoneTitle: 'الوقت',
    timezoneDesc: 'وقت تونس (UTC+01:00)',
    btnSavePreferences: 'سجّل',

    secAccount: 'الحساب',
    btnSignOut: 'اخرج من المنصة',
    dangerZone: 'انتبه',
    deleteAccountTitle: 'فسّخ الحساب نهائياً',
    deleteAccountDesc: 'الحساب والخدمات يتفسخو نهائياً، والرصيد اللي قعد يتسحب',
    btnDeleteAccount: 'أكّد التفسيخ',

    savedSuccess: 'تسجّل',
    saveError: 'ما نجّمناش نسجّلو، عاود جرّب.',

    // Dashboard Overview
    dashWelcome: 'مرحبا بيك',
    cookieRegion: 'الكوكيز',
    cookieText: 'نستعملو كوكيز ضروريين باش تقعد كونيكتي وفلوسك في الإسكرو تبقى محمية.',
    cookiePolicy: 'سياسة الخصوصية',
    cookieEssential: 'الضروري برك',
    cookieAccept: 'نقبل الكل',
    dashChartEmpty: 'مازال ما ثماش أرقام. الرسم يتعبّى كيف تكمّل أول كوموند.',
    dashFreelancerWorkspace: 'مساحة الفريلانسر',
    dashClientWorkspace: 'مساحة صاحب البروجي',
    dashFreelancerSubtitle: 'حطّ خدماتك، تبّع الطلبات اللي جاتك، وشوف البروجيات متاع الشركات التونسية.',
    dashClientSubtitle: 'حطّ بروجياتك، شوف خدمات الفريلانسرز التوانسة، وتبّع الكونترات اللي فلوسها في الضمان.',
    dashBrowseOpenJobs: 'شوف البروجيات المحلولة',
    dashPostNewGig: 'زيد خدمة',
    dashExploreFreelancerGigs: 'شوف خدمات الفريلانسرز',
    dashPostProjectBrief: 'حطّ بروجي جديد',
    dashTotalEarnings: 'المداخيل الكل',
    dashActiveOrders: 'الطلبات اللي ماشية',
    dashCompletionRate: 'نسبة الكمال',
    dashPublishedGigs: 'الخدمات المنشورة',
    dashTotalEscrowSpent: 'الفلوس اللي حطيتها في الضمان',
    dashActiveContracts: 'الكونترات اللي ماشية',
    dashCompletedJobs: 'البروجيات اللي كملت',
    dashPostedProjects: 'البروجيات اللي حطيتها',
    dashMonthlyRevenue: 'المداخيل كل شهر (د.ت)',
    dashMonthlyEscrowSpend: 'اللي تصرف في الضمان (د.ت)',
    dashMonthlyCompletedOrders: 'الطلبات اللي تسلمت كل شهر',
    dashMonthlyPlacedOrders: 'الطلبات اللي تعملت كل شهر',
    dashRecentContracts: 'آخر الكونترات والطلبات',
    dashViewAll: 'شوف الكل',
    dashNoContracts: 'ما فماش كونترات للتوّا.',
    dashNoContractsSub: 'ابدا شوف البروجيات ولا حطّ خدمتك.',
    dashColOrderId: 'نومرو الطلب',
    dashColParty: 'مع شكون',
    dashColService: 'الخدمة / البروجي',
    dashColAmount: 'المبلغ',
    dashColStatus: 'الحالة',
    dashColDate: 'التاريخ',

    // Wallet
    walletTitle: 'المحفظة متاعي',
    walletSubtitle: 'فلوس الضمان، طلبات السحب وكل الحركات',
    walletAvailableBalance: 'الرصيد اللي تنجم تستعملو',
    walletTotalPayouts: 'اللي قبضتو (88%)',
    walletTotalSpent: 'اللي صرفتو',
    walletEscrowLocked: 'محجوز في الضمان (Escrow)',
    walletActiveContracts: 'الكونترات اللي ماشية',
    walletOrderActivity: 'الطلبات وحركة الضمان',
    walletOrdersCount: 'طلبات',
    walletNoOrders: 'ما فماش حركات للتوّا.',
    walletNoOrdersSub: 'ابدا كونترا على أستيريا وتلقى هنا كل حركة فلوس.',
    walletTopUpCard: 'عبّي المحفظة بالكارطة',
    walletWithdrawEarnings: 'اسحب فلوسك',
    walletTopUpTitle: 'عبّي المحفظة',
    walletWithdrawTitle: 'طلب سحب',
    walletAmountToAdd: 'قدّاش تحب تزيد (د.ت) *',
    walletAmountToWithdraw: 'قدّاش تحب تسحب (د.ت) *',
    walletPayoutMethod: 'كيفاش تحب تقبض *',
    walletCancel: 'بطّل',
    walletPay: 'خلّص توّا',
    walletRequestWithdraw: 'أكّد السحب',

    // Orders
    ordersTitle: 'الطلبات والكونترات متاعي',
    ordersSubtitle: 'تبّع الطلبات، سلّم الفيشيات وحكي مع الطرف الآخر',
    ordersExploreGigs: 'شوف الخدمات',
    ordersNoActiveOrders: 'ما فماش طلبات ماشية',
    ordersNoActiveOrdersSub: 'اطلب خدمة ولا اتّفق على عرض في الميساجات، وتتحل هنا مساحة الخدمة.',
    ordersBrowseGigs: 'شوف الخدمات',
    ordersColGig: 'الخدمة / الطلب',
    ordersColRole: 'إنت شكون',
    ordersColEscrow: 'اللي في الضمان',
    ordersColStatus: 'الحالة',
    ordersColDate: 'التاريخ',
    ordersColActions: 'شنوّة تعمل',
    ordersRoleClient: 'صاحب البروجي (شاري)',
    ordersRoleFreelancer: 'فريلانسر (بايع)',
    ordersContactSeller: 'ابعث للفريلانسر',
    ordersContactClient: 'ابعث للكليان',
    ordersWorkspace: 'مساحة الخدمة',

    // Analytics
    analyticsTitle: 'الأرقام والمداخيل',
    analyticsSubtitle: 'أرقام حقيقية من الكونترات اللي كملتها',
    analyticsTotalRevenue: 'المداخيل الكل',
    analyticsCompletedOrders: 'الطلبات اللي كملت',
    analyticsFulfillmentRate: 'نسبة النجاح',
    analyticsActiveGigs: 'الخدمات المتوفرة',
    analyticsClientRating: 'تقييم الكليانات',
    analyticsRepeatClients: 'كليانات يرجعو',
    analyticsEscrowSpent: 'اللي تصرف في الضمان',
    analyticsSuccessRate: 'نسبة الفلوس اللي تسرحت',
    analyticsPostedProjects: 'البروجيات اللي حطيتها',
    analyticsActiveContracts: 'الكونترات اللي ماشية',
    analyticsUniqueSellers: 'الفريلانسرز اللي خدمت معاهم',
    analyticsRevenueFlow: 'الفلوس اللي دخلت من المراحل المسلّمة',
    analyticsContractsVolume: 'عدد الكونترات والطلبات',
    analyticsContractsDesc: 'الطلبات اللي تعالجت كل شهر',

    // Verification (KYC)
    kycTitle: 'ثبّت هويتك (CIN)',
    kycSubtitle: 'ثبّت هويتك باش تاخو شارة "متحقق" وتنجم تخدم وتسحب فلوسك.',
    kycStatusApprovedTitle: 'هويتك متحققة',
    kycStatusApprovedDesc: 'فريق أستيريا ثبّت في الوثائق متاعك. حسابك متحقق.',
    kycStatusPendingTitle: 'الطلب متاعك تحت المراجعة',
    kycStatusPendingDesc: 'وصلونا الوثائق متاعك، قاعدين نراجعو فيهم ونجاوبوك قريب.',
    kycStatusRejectedTitle: 'طلب التثبيت ترفض',
    kycStep1: '1. المعلومات الشخصية',
    kycStep2: '2. حطّ تصاور الوثائق (واضحين ويتقراو)',
    kycFullName: 'الإسم واللقب كيما في الكارطة *',
    kycDob: 'تاريخ الولادة *',
    kycCountry: 'البلاد اللي ساكن فيها *',
    kycDocType: 'نوع الوثيقة *',
    kycDocNumber: 'نومرو الكارطة (8 أرقام) *',
    kycIdFront: 'الكارطة من القدّام',
    kycIdBack: 'الكارطة من التالي',
    kycSelfie: 'سيلفي وانت شادد الكارطة',
    kycSubmit: 'ابعث الطلب',
    kycResubmit: 'بدّل وعاود ابعث الوثائق',
    kycSubmitting: 'قاعدين نبعثو في الوثائق...',

    // Profile
    profileTitle: 'البروفايل',
    profileDetails: 'معلومات الحساب',
    profileEdit: 'بدّل البروفايل',
    profileCancel: 'بطّل التبديل',
    profileFullName: 'الإسم واللقب',
    profileBio: 'شكونك في سطرين',
    profileAboutMe: 'عليّا',
    profileNoBio: 'مازلت ما كتبت شي على روحك.',
    profileSkills: 'المهارات والتكنولوجيات',
    profileLanguages: 'اللغات',
    profileWebsite: 'السيت ولا البورتفوليو',
    profileHourlyRate: 'السوم في الساعة (د.ت)',
    profileLocation: 'الولاية ولا المدينة',
    profileSave: 'سجّل',
    profileSaving: 'قاعدين نسجّلو...',
    profileUpdatedSuccess: 'البروفايل تبدّل!',

    // Gigs & Jobs
    gigsTitle: 'الخدمات متاعي',
    gigsSubtitle: 'خدماتك المنشورة في سوق أستيريا',
    gigsNewGig: 'زيد خدمة جديدة',
    gigsNoGigs: 'مازلت ما حطيت حتى خدمة',
    gigsNoGigsSub: 'حطّ خدماتك وتجيك طلبات من كليانات في تونس وبرّا.',
    gigsCreateFirst: 'حطّ أول خدمة توّا',
    gigsDeliveryDays: 'أيام باش يسلّم',
    gigsPreview: 'شوف',
    gigsEdit: 'بدّل',
    jobsTitle: 'البروجيات متاعي والعروض',
    jobsSubtitle: 'تبّع بروجياتك، شوف عروض الفريلانسرز وقارن الأسوام، والخلاص مضمون.',
    jobsNewProject: 'حطّ بروجي جديد',
    jobsNoJobs: 'مازلت ما حطيت حتى بروجي',
    jobsNoJobsSub: 'حطّ شنوّة تحتاج وتجيك عروض من أحسن الفريلانسرز التوانسة.',
    jobsPostFirst: 'حطّ أول بروجي توّا',
    jobsApplications: 'عروض',
  },
}

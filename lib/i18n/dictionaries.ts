import type { Locale } from './config';
import type { InfoPageSlug } from '@/lib/constants';

export interface InfoSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  afterBullets?: string;
  showContactLinks?: boolean;
  showBankRib?: boolean;
}

export interface Dictionary {
  meta: {
    siteTitle: string;
    siteDescription: string;
    productsTitle: string;
    productsDescription: string;
    cartTitle: string;
    cartDescription: string;
  };
  nav: {
    home: string;
    shop: string;
    track: string;
    account: string;
    about: string;
    contact: string;
    cartLabel: string;
    openMenu: string;
    closeMenu: string;
    switchLanguage: string;
    toggleDarkMode: string;
  };
  home: {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    heroDescription: string;
    ctaShop: string;
    ctaStory: string;
    features: {
      craftTitle: string;
      craftDesc: string;
      deliveryTitle: string;
      deliveryDesc: string;
      codTitle: string;
      codDesc: string;
    };
    featuredTitle: string;
    featuredSubtitle: string;
    viewAll: string;
    bannerEyebrow: string;
    bannerTitle: string;
    bannerDesc: string;
    bannerCta: string;
  };
  products: {
    heroEyebrow: string;
    heroTitle: string;
    heroDesc: string;
    collectionTitle: string;
    searchPlaceholder: string;
    filtersButton: string;
    filtersTitle: string;
    clearFilters: string;
    priceRange: string;
    allPrices: string;
    under200: string;
    between200And400: string;
    over400: string;
    outOfStock: string;
    filterAll: string;
    filterBracelet: string;
    filterWallet: string;
    sortLabel: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortName: string;
    itemsCount: string;
    allCategories: string;
    addToCart: string;
    addedToCart: string;
    viewProduct: string;
    emptyTitle: string;
    emptyDesc: string;
    resetFilter: string;
  };
  productDetail: {
    breadcrumbHome: string;
    breadcrumbShop: string;
    colors: string;
    selectColor: string;
    materials: string;
    size: string;
    quantity: string;
    addToCart: string;
    outOfStock: string;
    inStock: string;
    zoomPhoto: string;
    closeLightbox: string;
    relatedTitle: string;
    relatedSubtitle: string;
    notFoundTitle: string;
    notFoundDesc: string;
    backToShop: string;
    trustDelivery: string;
    trustCod: string;
    trustReturns: string;
  };
  cart: {
    drawerTitle: string;
    pageTitle: string;
    pageSubtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    browseProducts: string;
    remove: string;
    clearCart: string;
    subtotal: string;
    shipping: string;
    shippingFree: string;
    freeShippingUnlocked: string;
    freeShippingRemainingPrefix: string;
    freeShippingRemainingSuffix: string;
    total: string;
    goToCheckout: string;
    continueShopping: string;
    closeDrawer: string;
    formTitle: string;
    paymentBadge: string;
    fullName: string;
    fullNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    city: string;
    cityPlaceholder: string;
    address: string;
    addressPlaceholder: string;
    comment: string;
    commentPlaceholder: string;
    submitOrder: string;
    submittingOrder: string;
    errorGeneric: string;
    errorInvalidPhone: string;
    modalTitle: string;
    modalMessage: string;
    modalBankTransferNote: string;
    modalClose: string;
    trackingCodeLabel: string;
    copyTrackingCode: string;
    copiedTrackingCode: string;
    trackOrderCta: string;
    guestTrackingHint: string;
    loggedInPrefillBadge: string;
    payment: {
      sectionTitle: string;
      sectionSubtitle: string;
      procedureHeading: string;
      selectedLabel: string;
      cod: {
        title: string;
        badge: string;
        description: string;
        steps: string[];
      };
      bankTransfer: {
        title: string;
        badge: string;
        description: string;
        steps: string[];
        whatsappCardTitle: string;
        whatsappCardDesc: string;
        requestRibWhatsapp: string;
        whatsappPrefill: string;
      };
    };
  };
  footer: {
    followInstagram: string;
    brandHeading: string;
    infoHeading: string;
    newsletterHeading: string;
    newsletterPlaceholder: string;
    newsletterSubmit: string;
    newsletterSubmitting: string;
    newsletterHint: string;
    newsletterSuccessTitle: string;
    newsletterSuccessMessage: string;
    newsletterError: string;
    close: string;
    madeBy: string;
    rights: string;
  };
  infoNav: Record<InfoPageSlug, string>;
  infoPages: Record<
    InfoPageSlug,
    {
      title: string;
      description: string;
      sections: InfoSection[];
    }
  >;
  track: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    submit: string;
    searching: string;
    notFound: string;
    privacyNotice: string;
    orderNumber: string;
    trackingCode: string;
    placedOn: string;
    shippedOn: string;
    deliveredOn: string;
    paymentMethod: string;
    cod: string;
    bankTransfer: string;
    itemsTitle: string;
    subtotal: string;
    shipping: string;
    shippingFree: string;
    total: string;
    carrierButton: string;
    carrierPending: string;
    signInPrompt: string;
    signInLink: string;
    statuses: {
      new: string;
      confirmed: string;
      shipped: string;
      delivered: string;
      cancelled: string;
    };
  };
  account: {
    title: string;
    subtitle: string;
    signInTab: string;
    registerTab: string;
    emailLabel: string;
    passwordLabel: string;
    fullNameLabel: string;
    signInButton: string;
    registerButton: string;
    signingIn: string;
    registering: string;
    checkEmailNotice: string;
    passwordTooShort: string;
    trackWithoutAccount: string;
    trackWithoutAccountCta: string;
    ordersTab: string;
    profileTab: string;
    signOut: string;
    noOrdersTitle: string;
    noOrdersDesc: string;
    browseShop: string;
    claimTitle: string;
    claimPlaceholder: string;
    claimButton: string;
    claimSuccess: string;
    profileTitle: string;
    profileSubtitle: string;
    saveProfile: string;
    profileSaved: string;
    deliveryAddress: string;
    carrierButton: string;
    copyCode: string;
    copiedCode: string;
  };
  notFound: {
    title: string;
    description: string;
    backHome: string;
  };
}

const fr: Dictionary = {
  meta: {
    siteTitle: 'Kapsy Shop — Maroquinerie & Bracelets en Cuir Artisanal',
    siteDescription:
      'Découvrez les bracelets et portefeuilles en cuir véritable fabriqués à la main au Maroc. Livraison sous 48h (gratuite au-delà de 500 dhs) et paiement à la livraison.',
    productsTitle: 'Boutique | Kapsy Shop',
    productsDescription:
      'Parcourez notre collection artisanale de bracelets et portefeuilles en cuir faits main au Maroc.',
    cartTitle: 'Panier & Commande | Kapsy Shop',
    cartDescription:
      'Finalisez votre commande Kapsy : livraison sous 48h partout au Maroc (30 dhs, gratuite au-delà de 500 dhs).',
  },
  nav: {
    home: 'Accueil',
    shop: 'Boutique',
    track: 'Suivi',
    account: 'Mon compte',
    about: 'À propos',
    contact: 'Contact',
    cartLabel: 'Ouvrir le panier',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    switchLanguage: 'Changer de langue',
    toggleDarkMode: 'Changer de thème',
  },
  home: {
    badge: 'Maroquinerie Artisanale · Maroc',
    heroTitle: "Ce n'est pas qu'un Bracelet",
    heroSubtitle: "C'est un Super-Pouvoir",
    heroDescription:
      'Des bracelets et portefeuilles en cuir véritable façonnés à la main par des artisans passionnés, pensés pour sublimer votre style au quotidien.',
    ctaShop: 'Découvrir la boutique',
    ctaStory: 'Notre savoir-faire',
    features: {
      craftTitle: '100 % Fait Main au Maroc',
      craftDesc: 'Cuir sélectionné avec soin et finitions artisanales conçues pour durer.',
      deliveryTitle: 'Livraison 48h · Gratuite > 500 dhs',
      deliveryDesc:
        'Expédition rapide partout au Maroc pour 30 dhs, et offerte dès que votre panier dépasse 500 dhs.',
      codTitle: 'Paiement à la Livraison',
      codDesc: 'Commandez en toute confiance et réglez en espèces à la réception.',
    },
    featuredTitle: 'Pièces Phares',
    featuredSubtitle: 'Nos créations en cuir les plus appréciées du moment.',
    viewAll: 'Voir toute la collection',
    bannerEyebrow: 'Savoir-faire marocain',
    bannerTitle: 'Le cuir artisanal à votre poignet',
    bannerDesc:
      'Chaque pièce Kapsy est réalisée en petite série et livrée dans un écrin soigné — idéale pour vous faire plaisir ou offrir un cadeau mémorable.',
    bannerCta: 'Explorer la collection',
  },
  products: {
    heroEyebrow: 'Collection Kapsy',
    heroTitle: 'Le cuir artisanal à votre poignet',
    heroDesc:
      'Des bracelets et portefeuilles en cuir de haute qualité, faits à la main par des artisans passionnés. Des pièces uniques, durables et élégantes, conçues pour traverser le temps.',
    collectionTitle: 'Parcourez la collection',
    searchPlaceholder: 'Rechercher un produit, une couleur, un matériau...',
    filtersButton: 'Filtres',
    filtersTitle: 'Filtrer par',
    clearFilters: 'Tout réinitialiser',
    priceRange: 'Budget',
    allPrices: 'Tous les prix',
    under200: 'Moins de 200 dhs',
    between200And400: '200 – 400 dhs',
    over400: 'Plus de 400 dhs',
    outOfStock: 'Rupture',
    filterAll: 'Tout',
    filterBracelet: 'Bracelets',
    filterWallet: 'Portefeuilles',
    sortLabel: 'Trier par',
    sortPriceAsc: 'Prix croissant',
    sortPriceDesc: 'Prix décroissant',
    sortName: 'Nom (A–Z)',
    itemsCount: 'articles',
    allCategories: 'Tout voir',
    addToCart: 'Ajouter au panier',
    addedToCart: 'Ajouté !',
    viewProduct: 'Voir le produit',
    emptyTitle: 'Aucun article trouvé',
    emptyDesc: 'Essayez un autre filtre ou revenez bientôt pour nos nouveautés.',
    resetFilter: 'Afficher tout',
  },
  productDetail: {
    breadcrumbHome: 'Accueil',
    breadcrumbShop: 'Boutique',
    colors: 'Couleurs',
    selectColor: 'Choisir une couleur',
    materials: 'Matériaux',
    size: 'Taille',
    quantity: 'Quantité',
    addToCart: 'Ajouter au panier',
    outOfStock: 'Temporairement en rupture',
    inStock: 'En stock',
    zoomPhoto: 'Agrandir la photo',
    closeLightbox: 'Fermer',
    relatedTitle: 'Vous aimerez aussi',
    relatedSubtitle: 'Autres créations artisanales de notre collection.',
    notFoundTitle: 'Produit introuvable',
    notFoundDesc: "Ce produit n'existe pas ou n'est plus disponible dans notre catalogue.",
    backToShop: 'Retour à la boutique',
    trustDelivery: 'Livraison 48h au Maroc (30 dhs · gratuite au-delà de 500 dhs)',
    trustCod: 'Paiement en espèces à la livraison',
    trustReturns: 'Retour immédiat gratuit à la réception',
  },
  cart: {
    drawerTitle: 'Panier',
    pageTitle: 'Votre Panier',
    pageSubtitle: 'Vérifiez vos articles et renseignez vos coordonnées de livraison.',
    emptyTitle: 'Votre panier est vide',
    emptyDesc: 'Parcourez nos bracelets et portefeuilles faits main pour trouver votre pièce idéale.',
    browseProducts: 'Découvrir la boutique',
    remove: 'Retirer',
    clearCart: 'Vider le panier',
    subtotal: 'Sous-total',
    shipping: 'Livraison',
    shippingFree: 'Gratuite',
    freeShippingUnlocked: 'Livraison gratuite débloquée (> 500 dhs) !',
    freeShippingRemainingPrefix: 'Ajoutez',
    freeShippingRemainingSuffix: 'pour profiter de la livraison gratuite (> 500 dhs)',
    total: 'Total à payer',
    goToCheckout: 'Passer la commande',
    continueShopping: 'Continuer mes achats',
    closeDrawer: 'Fermer le panier',
    formTitle: 'Informations de livraison',
    paymentBadge: 'Paiement à la livraison (espèces)',
    fullName: 'Nom complet',
    fullNamePlaceholder: 'Votre nom et prénom',
    phone: 'Téléphone',
    phonePlaceholder: 'ex. 06 12 34 56 78',
    city: 'Ville',
    cityPlaceholder: 'Sélectionnez votre ville',
    address: 'Adresse complète',
    addressPlaceholder: 'Quartier, rue, immeuble et numéro...',
    comment: 'Commentaire (optionnel)',
    commentPlaceholder: 'Instructions de livraison, créneau horaire, emballage cadeau...',
    submitOrder: 'Valider la commande',
    submittingOrder: 'Envoi en cours...',
    errorGeneric: "Une erreur s'est produite lors de l'envoi. Veuillez réessayer ou nous contacter sur WhatsApp.",
    errorInvalidPhone: 'Veuillez saisir un numéro de téléphone valide.',
    modalTitle: 'Commande confirmée',
    modalMessage:
      'Merci pour votre commande ! Un membre de notre équipe vous contactera très prochainement pour confirmer la livraison.',
    modalBankTransferNote:
      'Pour finaliser votre commande par virement bancaire, cliquez sur le bouton WhatsApp ci-dessous : un agent Kapsy vous enverra immédiatement notre document RIB officiel.',
    modalClose: 'Retour à la boutique',
    trackingCodeLabel: 'Code de suivi unique',
    copyTrackingCode: 'Copier le code',
    copiedTrackingCode: 'Code copié !',
    trackOrderCta: 'Suivre ma commande',
    guestTrackingHint:
      'Conservez ce code unique pour suivre votre commande à tout moment, même sans compte.',
    loggedInPrefillBadge: 'Coordonnées pré-remplies depuis votre compte',
    payment: {
      sectionTitle: 'Mode de paiement & Procédure',
      sectionSubtitle: 'Choisissez le mode de règlement qui vous convient.',
      procedureHeading: 'Comment procéder :',
      selectedLabel: 'Mode de paiement',
      cod: {
        title: 'Paiement à la livraison',
        badge: 'Espèces',
        description: 'Réglez directement en espèces au livreur à réception de votre colis.',
        steps: [
          'Renseignez vos coordonnées de livraison et validez votre commande.',
          'Notre équipe vous contacte rapidement pour confirmer la livraison sous 48h.',
          'Vérifiez votre colis à la réception et réglez en espèces auprès du livreur.',
        ],
      },
      bankTransfer: {
        title: 'Virement bancaire',
        badge: 'Sécurisé',
        description: 'Idéal pour un cadeau livré directement ou pour régler à distance par virement.',
        steps: [
          'Validez votre commande avec vos informations de livraison.',
          'Cliquez sur le bouton WhatsApp après confirmation : un agent Kapsy vous transmettra le document RIB officiel.',
          'Effectuez le virement et envoyez le reçu sur la même conversation WhatsApp pour lancer l’expédition.',
        ],
        whatsappCardTitle: 'Document RIB envoyé par un agent Kapsy',
        whatsappCardDesc:
          'Pour des raisons de sécurité, notre RIB n’est pas affiché publiquement. Dès la validation de votre commande, un conseiller Kapsy vous l’envoie directement sur WhatsApp.',
        requestRibWhatsapp: 'Recevoir le RIB Kapsy sur WhatsApp',
        whatsappPrefill:
          'Bonjour Kapsy, je viens de passer une commande par virement bancaire et je souhaite recevoir le RIB officiel :',
      },
    },
  },
  footer: {
    followInstagram: 'Suivez notre Instagram',
    brandHeading: 'Marque',
    infoHeading: 'Informations',
    newsletterHeading: 'Inscrivez-vous à la newsletter',
    newsletterPlaceholder: 'Votre adresse e-mail',
    newsletterSubmit: 'OK',
    newsletterSubmitting: '...',
    newsletterHint: 'Recevez nos nouveautés, accès exclusifs et offres spéciales.',
    newsletterSuccessTitle: 'Inscription réussie',
    newsletterSuccessMessage:
      'Vous êtes inscrit ! Merci de rejoindre la communauté Kapsy — vous serez informé en avant-première de nos nouvelles pièces.',
    newsletterError: "Impossible d'enregistrer votre inscription pour le moment. Veuillez réessayer.",
    close: 'Fermer',
    madeBy: 'Réalisé par',
    rights: 'Tous droits réservés.',
  },
  infoNav: {
    about: 'À propos',
    contactus: 'Contactez-nous',
    privacy: 'Confidentialité',
    terms: "Conditions d'utilisation",
    shipping: 'Livraison & Retours',
    payment: 'Paiement',
  },
  infoPages: {
    about: {
      title: 'À propos de Kapsy',
      description: 'Découvrez histoire, savoir-faire artisanal et valeurs de la marque marocaine Kapsy.',
      sections: [
        {
          heading: 'Passion pour la maroquinerie intemporelle',
          paragraphs: [
            "Chez Kapsy, nous sommes fiers de créer des accessoires en cuir faits à la main qui allient élégance, caractère et durabilité. Des bracelets distinctifs aux portefeuilles raffinés, chaque pièce est minutieusement conçue et façonnée au cœur du Maroc à partir de cuirs d'exception.",
          ],
        },
        {
          heading: 'Un engagement sans compromis sur la qualité',
          paragraphs: [
            "La qualité est au cœur de chacune de nos étapes. Chaque matière est sélectionnée avec soin et nos artisans mettent tout leur savoir-faire au service du moindre détail, pour des accessoires qui traversent les années sans perdre leur allure.",
          ],
        },
        {
          heading: 'Un design moderne pour le quotidien',
          paragraphs: [
            "Nos créations marient esthétique classique et lignes contemporaines. Que vous recherchiez une pièce forte ou une touche subtile pour compléter votre tenue, notre collection s'adapte à tous les styles.",
          ],
        },
        {
          heading: 'Une démarche responsable',
          paragraphs: [
            "Conscients de notre impact sur l'environnement, nous privilégions des matériaux durables et des pratiques de production artisanales responsables afin de créer des pièces faites pour durer.",
          ],
        },
        {
          heading: 'Un écrin prêt à offrir',
          paragraphs: [
            "Dès la réception de votre commande, vous ressentirez l'attention portée aux finitions. Chaque pièce est soigneusement emballée dans un coffret élégant, prêt à offrir à vos proches.",
          ],
        },
        {
          heading: 'Personnalisation — Votre signature sur cuir',
          paragraphs: [
            "Nous préparons un service de personnalisation sur mesure qui vous permettra d'apposer vos initiales ou une gravure personnelle sur nos créations en cuir.",
          ],
        },
      ],
    },
    contactus: {
      title: 'Contactez-nous',
      description: "Besoin d'aide pour une commande, une livraison ou un conseil ? Contactez l'équipe Kapsy.",
      sections: [
        {
          heading: "L'équipe service client Kapsy",
          paragraphs: [
            "Notre équipe est à votre écoute pour toute question concernant nos produits, le suivi de votre commande, la livraison, les retours ou les échanges. Nous sommes disponibles tous les jours de 8h à 18h.",
          ],
        },
        {
          heading: 'Coordonnées directes',
          paragraphs: ['Choisissez le canal qui vous convient le mieux :'],
          showContactLinks: true,
        },
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      description: 'Comment Kapsy collecte, utilise et protège vos données personnelles.',
      sections: [
        {
          heading: 'Introduction',
          paragraphs: [
            "Bienvenue chez Kapsy. Cette politique de confidentialité explique comment nous collectons, utilisons et protégeons vos informations personnelles lorsque vous naviguez sur notre site ou passez commande.",
          ],
        },
        {
          heading: 'Informations collectées',
          paragraphs: ['Lors d’une commande sur Kapsy, nous collectons uniquement les informations nécessaires :'],
          bullets: ['Nom complet', 'Numéro de téléphone', 'Ville et adresse de livraison'],
          afterBullets: 'Ces données servent exclusivement au traitement et à l’acheminement de votre commande.',
        },
        {
          heading: 'Utilisation de vos informations',
          paragraphs: ['Nous utilisons vos données pour :'],
          bullets: [
            'Préparer, confirmer et livrer vos commandes',
            'Vous tenir informé du suivi de livraison',
            'Répondre à vos demandes auprès du service client',
            'Améliorer notre boutique et nos services',
            'Vous envoyer nos actualités si vous vous êtes inscrit à la newsletter',
          ],
          afterBullets:
            'Vos données ne sont jamais vendues ni cédées à des tiers, hormis à notre partenaire de livraison afin d’acheminer votre colis.',
        },
        {
          heading: 'Sécurité & Paiement',
          paragraphs: [
            "Nous ne stockons aucune donnée bancaire sur notre site. Nous mettons en œuvre des mesures adaptées pour prévenir tout accès non autorisé ou divulgation de vos informations.",
          ],
        },
        {
          heading: 'Nous contacter',
          paragraphs: ['Pour toute question concernant vos données personnelles :'],
          showContactLinks: true,
        },
      ],
    },
    terms: {
      title: "Conditions d'utilisation",
      description: "Conditions générales d'utilisation du site Kapsy Shop.",
      sections: [
        {
          heading: 'Introduction',
          paragraphs: [
            "Bienvenue sur Kapsy. En accédant à ce site ou en l'utilisant, vous acceptez de respecter les présentes conditions d'utilisation.",
          ],
        },
        {
          heading: 'Propriété intellectuelle',
          paragraphs: [
            "L'ensemble des contenus présents sur ce site (textes, photographies, visuels, logos et code) appartient à Kapsy et est protégé par les lois applicables. Toute reproduction sans autorisation préalable est interdite.",
          ],
        },
        {
          heading: 'Utilisation du site',
          paragraphs: ["Vous vous engagez à utiliser ce site uniquement à des fins licites. Il est notamment interdit de :"],
          bullets: [
            'Transmettre tout contenu illégal, nuisible ou offensant',
            "Usurper l'identité d'une personne ou d'une entité",
            'Perturber le bon fonctionnement du site ou tenter un accès non autorisé',
          ],
        },
        {
          heading: 'Limitation de responsabilité & Modifications',
          paragraphs: [
            "Kapsy s'efforce de maintenir des informations exactes et à jour, mais ne saurait être tenu responsable des dommages indirects liés à l'utilisation du site ou de liens externes. Nous nous réservons le droit de mettre à jour ces conditions à tout moment.",
          ],
        },
        {
          heading: 'Questions',
          paragraphs: ["Pour toute question relative à ces conditions d'utilisation :"],
          showContactLinks: true,
        },
      ],
    },
    shipping: {
      title: 'Livraison & Retours',
      description:
        'Tarifs de livraison au Maroc (30 dhs, gratuite pour toute commande supérieure à 500 dhs) et politique de retour Kapsy.',
      sections: [
        {
          heading: 'Tarifs de livraison partout au Maroc',
          paragraphs: [
            "Les frais de livraison s'élèvent à 30 dhs partout au Maroc, que vous soyez dans une grande ville ou dans une région plus éloignée.",
            "La livraison est offerte (gratuite) si et seulement si le montant total des articles de votre commande est strictement supérieur à 500 dhs.",
          ],
          bullets: [
            'Commande inférieure ou égale à 500 dhs : frais de livraison de 30 dhs',
            'Commande strictement supérieure à 500 dhs : livraison gratuite (0 dhs)',
          ],
        },
        {
          heading: 'Expédition rapide sous 48 heures',
          paragraphs: [
            "Nous mettons tout en œuvre pour livrer votre colis sous 48h dans plus de 95 % des cas, en partenariat avec un transporteur professionnel et fiable.",
          ],
        },
        {
          heading: 'Retours immédiats gratuits',
          paragraphs: [
            "Vous pouvez vérifier votre colis à la réception : si vous constatez le moindre souci au moment de la livraison, le retour immédiat est totalement gratuit. Après acceptation du colis, les frais de retour ultérieurs restent à la charge du client.",
          ],
        },
        {
          heading: 'Zone de livraison actuelle',
          paragraphs: [
            "La livraison est actuellement disponible exclusivement au Maroc. Nous travaillons activement pour proposer prochainement l'expédition internationale.",
          ],
        },
        {
          heading: 'Emballage cadeau Kapsy',
          paragraphs: [
            "Chaque commande est présentée dans un écrin soigné prêt à offrir, pour faire plaisir sans effort.",
          ],
        },
      ],
    },
    payment: {
      title: 'Politique de paiement',
      description: 'Modes de paiement acceptés chez Kapsy Shop : paiement à la livraison et virement bancaire.',
      sections: [
        {
          heading: '1. Paiement à la livraison (Espèces)',
          paragraphs: [
            "Chez Kapsy, nous privilégions la simplicité et la confiance. Vous pouvez régler votre commande en espèces directement au livreur à la réception de votre colis.",
          ],
          bullets: [
            'Sélectionnez « Paiement à la livraison » lors de la validation de votre panier.',
            'Notre équipe confirme votre adresse et lance la livraison sous 48h.',
            'Vérifiez votre pièce à la livraison puis réglez en espèces.',
          ],
        },
        {
          heading: '2. Virement bancaire (via un conseiller Kapsy)',
          paragraphs: [
            "Vous pouvez également régler par virement bancaire, idéal si vous souhaitez offrir un cadeau livré directement au destinataire ou payer à distance. Pour votre sécurité, notre RIB n'est pas affiché publiquement sur le site.",
          ],
          bullets: [
            'Choisissez « Virement bancaire » au moment de valider votre commande.',
            'Cliquez sur le lien WhatsApp affiché après validation pour contacter un agent Kapsy.',
            'Notre agent vous envoie le document RIB officiel ; envoyez-lui ensuite le reçu du virement pour lancer l’expédition immédiate.',
          ],
          showBankRib: true,
        },
        {
          heading: 'Besoin d’assistance ?',
          paragraphs: ['Notre équipe est disponible tous les jours pour répondre à vos questions de paiement :'],
          showContactLinks: true,
        },
      ],
    },
  },
  track: {
    title: 'Suivre votre commande',
    subtitle:
      'Entrez votre code de suivi unique (ex. KPS-7X9M-2Q4A) pour connaître l’état de votre commande en temps réel.',
    inputLabel: 'Code de suivi',
    inputPlaceholder: 'Ex. KPS-7X9M-2Q4A',
    submit: 'Suivre',
    searching: 'Recherche...',
    notFound: 'Aucune commande trouvée avec ce code. Vérifiez le code exact reçu lors de votre commande.',
    privacyNotice:
      'Protection de la vie privée : aucune donnée personnelle (nom, téléphone, adresse) n’est affichée sans connexion.',
    orderNumber: 'Commande',
    trackingCode: 'Code de suivi',
    placedOn: 'Passée le',
    shippedOn: 'Expédiée le',
    deliveredOn: 'Livrée le',
    paymentMethod: 'Paiement',
    cod: 'Paiement à la livraison',
    bankTransfer: 'Virement bancaire',
    itemsTitle: 'Articles de la commande',
    subtotal: 'Sous-total',
    shipping: 'Livraison',
    shippingFree: 'Gratuite',
    total: 'Total',
    carrierButton: 'Suivre mon colis chez le transporteur',
    carrierPending: 'Le lien de suivi du transporteur apparaîtra ici dès l’expédition de votre colis.',
    signInPrompt: 'Vous avez un compte Kapsy ?',
    signInLink: 'Connectez-vous pour voir toutes vos commandes',
    statuses: {
      new: 'Reçue',
      confirmed: 'Confirmée',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    },
  },
  account: {
    title: 'Mon compte Kapsy',
    subtitle: 'Connectez-vous ou créez un compte pour retrouver l’historique de vos commandes et suivre vos livraisons.',
    signInTab: 'Connexion',
    registerTab: 'Créer un compte',
    emailLabel: 'Adresse e-mail',
    passwordLabel: 'Mot de passe',
    fullNameLabel: 'Nom complet',
    signInButton: 'Se connecter',
    registerButton: 'Créer mon compte',
    signingIn: 'Connexion...',
    registering: 'Création...',
    checkEmailNotice:
      'Compte créé ! Vérifiez votre boîte e-mail pour confirmer votre adresse, puis connectez-vous.',
    passwordTooShort: 'Le mot de passe doit contenir au moins 6 caractères.',
    trackWithoutAccount: 'Vous avez commandé sans compte ?',
    trackWithoutAccountCta: 'Suivre avec un code unique',
    ordersTab: 'Mes commandes',
    profileTab: 'Mes coordonnées',
    signOut: 'Déconnexion',
    noOrdersTitle: 'Aucune commande enregistrée',
    noOrdersDesc:
      'Vos prochaines commandes apparaîtront ici automatiquement, ou associez une ancienne commande avec son code de suivi.',
    browseShop: 'Découvrir la boutique',
    claimTitle: 'Associer une commande passée sans compte',
    claimPlaceholder: 'Code de suivi (ex. KPS-7X9M-2Q4A)',
    claimButton: 'Associer',
    claimSuccess: 'Commande associée à votre compte !',
    profileTitle: 'Coordonnées de livraison enregistrées',
    profileSubtitle: 'Ces informations pré-remplissent automatiquement votre panier lors de vos prochaines commandes.',
    saveProfile: 'Enregistrer',
    profileSaved: 'Coordonnées enregistrées !',
    deliveryAddress: 'Livraison',
    carrierButton: 'Suivre chez le transporteur',
    copyCode: 'Copier le code',
    copiedCode: 'Copié !',
  },
  notFound: {
    title: 'Page introuvable',
    description: "Désolé, la page que vous recherchez n'existe pas ou a été déplacée.",
    backHome: "Retour à l'accueil",
  },
};

const en: Dictionary = {
  meta: {
    siteTitle: 'Kapsy Shop — Handcrafted Leather Bracelets & Wallets',
    siteDescription:
      'Discover handcrafted genuine leather bracelets and wallets made in Morocco. 48h delivery across Morocco (30 dhs, free over 500 dhs) and cash on delivery.',
    productsTitle: 'Shop | Kapsy Shop',
    productsDescription:
      'Browse our handcrafted collection of leather bracelets and wallets made in Morocco.',
    cartTitle: 'Cart & Checkout | Kapsy Shop',
    cartDescription:
      'Complete your Kapsy order with fast 48h delivery across Morocco (30 dhs, free on orders over 500 dhs).',
  },
  nav: {
    home: 'Home',
    shop: 'Shop',
    track: 'Track Order',
    account: 'Account',
    about: 'About',
    contact: 'Contact',
    cartLabel: 'Open cart',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    switchLanguage: 'Switch language',
    toggleDarkMode: 'Toggle dark mode',
  },
  home: {
    badge: 'Handcrafted Leather · Morocco',
    heroTitle: "It's not just a Bracelet",
    heroSubtitle: "It's a SuperPower",
    heroDescription:
      'Genuine leather bracelets and wallets meticulously handcrafted by Moroccan artisans — timeless accessories built to elevate your everyday style.',
    ctaShop: 'Shop Now',
    ctaStory: 'Our Story',
    features: {
      craftTitle: '100% Handcrafted in Morocco',
      craftDesc: 'Finest quality genuine leather crafted with care to stand the test of time.',
      deliveryTitle: '48h Shipping · Free > 500 dhs',
      deliveryDesc:
        'Fast doorstep delivery across Morocco for 30 dhs, and free whenever your items total over 500 dhs.',
      codTitle: 'Cash on Delivery',
      codDesc: 'Order with confidence and pay in cash when your parcel arrives.',
    },
    featuredTitle: 'Featured Pieces',
    featuredSubtitle: 'Our most-loved handcrafted leather creations.',
    viewAll: 'View full collection',
    bannerEyebrow: 'Moroccan Craftsmanship',
    bannerTitle: 'Artisanal leather on your wrist',
    bannerDesc:
      'Every Kapsy accessory is crafted in small batches and arrives in gift-ready packaging — perfect for yourself or someone special.',
    bannerCta: 'Explore the Collection',
  },
  products: {
    heroEyebrow: 'Kapsy Collection',
    heroTitle: 'Artisanal leather on your wrist',
    heroDesc:
      'High-quality leather bracelets and wallets handcrafted by passionate artisans. Unique, durable, and timeless pieces designed to age with character.',
    collectionTitle: 'Browse the Collection',
    searchPlaceholder: 'Search products, colors, materials...',
    filtersButton: 'Filters',
    filtersTitle: 'Filter by',
    clearFilters: 'Clear all',
    priceRange: 'Price range',
    allPrices: 'All prices',
    under200: 'Under 200 dhs',
    between200And400: '200 – 400 dhs',
    over400: 'Over 400 dhs',
    outOfStock: 'Sold out',
    filterAll: 'All',
    filterBracelet: 'Bracelets',
    filterWallet: 'Wallets',
    sortLabel: 'Sort by',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortName: 'Name (A–Z)',
    itemsCount: 'items',
    allCategories: 'View all',
    addToCart: 'Add to Cart',
    addedToCart: 'Added!',
    viewProduct: 'View product',
    emptyTitle: 'No items found',
    emptyDesc: 'Try selecting another category or check back soon for new arrivals.',
    resetFilter: 'Show all',
  },
  productDetail: {
    breadcrumbHome: 'Home',
    breadcrumbShop: 'Shop',
    colors: 'Colors',
    selectColor: 'Select a color',
    materials: 'Materials',
    size: 'Size',
    quantity: 'Quantity',
    addToCart: 'Add to Cart',
    outOfStock: 'Temporarily out of stock',
    inStock: 'In stock',
    zoomPhoto: 'Zoom photo',
    closeLightbox: 'Close',
    relatedTitle: 'You may also like',
    relatedSubtitle: 'More handcrafted pieces from our collection.',
    notFoundTitle: 'Product not found',
    notFoundDesc: 'This item does not exist or is no longer available in our catalog.',
    backToShop: 'Back to Shop',
    trustDelivery: '48h delivery across Morocco (30 dhs · free over 500 dhs)',
    trustCod: 'Pay in cash on delivery',
    trustReturns: 'Free immediate return at delivery',
  },
  cart: {
    drawerTitle: 'Cart',
    pageTitle: 'Your Cart',
    pageSubtitle: 'Review your items and enter your delivery details below.',
    emptyTitle: 'Your cart is empty',
    emptyDesc: 'Explore our handcrafted leather bracelets and wallets to find your next favorite piece.',
    browseProducts: 'Browse Products',
    remove: 'Remove',
    clearCart: 'Clear cart',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    shippingFree: 'Free',
    freeShippingUnlocked: 'Free shipping unlocked (> 500 dhs)!',
    freeShippingRemainingPrefix: 'Add',
    freeShippingRemainingSuffix: 'more for free shipping (> 500 dhs)',
    total: 'Total to Pay',
    goToCheckout: 'Go to Checkout',
    continueShopping: 'Continue shopping',
    closeDrawer: 'Close cart',
    formTitle: 'Delivery Information',
    paymentBadge: 'Payment on delivery (cash)',
    fullName: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    phone: 'Phone Number',
    phonePlaceholder: 'e.g. +212 6 12 34 56 78',
    city: 'City',
    cityPlaceholder: 'Select your city',
    address: 'Delivery Address',
    addressPlaceholder: 'Neighborhood, street, building & apartment...',
    comment: 'Comment (optional)',
    commentPlaceholder: 'Delivery notes, preferred time, gift note...',
    submitOrder: 'Place Order',
    submittingOrder: 'Submitting...',
    errorGeneric: 'Something went wrong while submitting your order. Please try again or reach out on WhatsApp.',
    errorInvalidPhone: 'Please enter a valid phone number.',
    modalTitle: 'Order Confirmed',
    modalMessage:
      "Thank you for your order! We're almost there — one of our team members will contact you shortly to finalize delivery details.",
    modalBankTransferNote:
      'To finalize your bank transfer order, tap the WhatsApp button below — one of our Kapsy agents will immediately send you our official RIB document.',
    modalClose: 'Back to Shop',
    trackingCodeLabel: 'Unique Tracking Code',
    copyTrackingCode: 'Copy code',
    copiedTrackingCode: 'Code copied!',
    trackOrderCta: 'Track my order',
    guestTrackingHint:
      'Save this unique code to track your order anytime, even without creating an account.',
    loggedInPrefillBadge: 'Delivery details pre-filled from your account',
    payment: {
      sectionTitle: 'Payment Method & Procedure',
      sectionSubtitle: 'Select your preferred payment method below.',
      procedureHeading: 'How it works:',
      selectedLabel: 'Payment method',
      cod: {
        title: 'Cash on Delivery',
        badge: 'Cash',
        description: 'Pay in cash directly to the courier when your parcel arrives.',
        steps: [
          'Fill in your delivery details and submit your order.',
          'Our team contacts you shortly to confirm 48h shipping.',
          'Inspect your parcel on arrival and pay in cash to the courier.',
        ],
      },
      bankTransfer: {
        title: 'Bank Transfer (Virement)',
        badge: 'Secure',
        description: 'Ideal for direct gift deliveries or paying securely by bank transfer.',
        steps: [
          'Place your order with your delivery information.',
          'Tap the WhatsApp button after checkout so a Kapsy agent sends you our official RIB document.',
          'Complete the transfer and reply with your receipt on WhatsApp to dispatch your order immediately.',
        ],
        whatsappCardTitle: 'Official RIB sent privately by a Kapsy agent',
        whatsappCardDesc:
          'For security reasons, our bank RIB is not published on the website. Once your order is placed, message us on WhatsApp and an agent will send you the RIB document right away.',
        requestRibWhatsapp: 'Get Kapsy RIB on WhatsApp',
        whatsappPrefill:
          'Hello Kapsy, I just placed a bank transfer order and would like to receive the official RIB:',
      },
    },
  },
  footer: {
    followInstagram: 'Follow our Instagram',
    brandHeading: 'Brand',
    infoHeading: 'Information',
    newsletterHeading: 'Subscribe to our Newsletter',
    newsletterPlaceholder: 'Enter your email',
    newsletterSubmit: 'OK',
    newsletterSubmitting: '...',
    newsletterHint: 'Get notified about new arrivals, exclusive access, and more.',
    newsletterSuccessTitle: 'Subscription Successful',
    newsletterSuccessMessage:
      "You're all set! Thanks for subscribing — you'll be first to hear about our latest drops and promotions.",
    newsletterError: 'Could not save your subscription right now. Please try again.',
    close: 'Close',
    madeBy: 'Made by',
    rights: 'All rights reserved.',
  },
  infoNav: {
    about: 'About',
    contactus: 'Contact Us',
    privacy: 'Privacy',
    terms: 'Terms of Use',
    shipping: 'Shipping & Returns',
    payment: 'Payment Policies',
  },
  infoPages: {
    about: {
      title: 'About Kapsy',
      description: 'Discover the story, craftsmanship, and values behind Kapsy leather accessories.',
      sections: [
        {
          heading: 'Passion for Timeless Leather Craftsmanship',
          paragraphs: [
            'At Kapsy, we take pride in creating exquisite handcrafted leather accessories that exemplify elegance, style, and durability. From distinctive bracelets to refined wallets, each piece is meticulously designed and crafted in the heart of Morocco using only the finest quality leather.',
          ],
        },
        {
          heading: 'Commitment to Uncompromising Quality',
          paragraphs: [
            'Quality is at the core of everything we do. Each accessory is handpicked, and our skilled artisans dedicate their expertise to handcrafting every detail—delivering leather accessories that stand the test of time.',
          ],
        },
        {
          heading: 'Distinctive Designs for the Modern Gentleman',
          paragraphs: [
            'Our designs unite classic charm with modern sensibility. Whether you seek a bold statement piece or a subtle accent for your outfit, our collection caters to diverse tastes.',
          ],
        },
        {
          heading: 'A Commitment to Sustainability',
          paragraphs: [
            'We are conscious of our environmental footprint and prioritize durable materials and responsible artisanal production practices so every piece is made to last.',
          ],
        },
        {
          heading: 'Personal Touch, Giftable Elegance',
          paragraphs: [
            'Every Kapsy piece is beautifully packaged in a refined gift-ready box, making it effortless to share exceptional craftsmanship with the people you care about.',
          ],
        },
        {
          heading: 'Customization — Your Signature on Leather',
          paragraphs: [
            'We are preparing a bespoke customization service so you can add a meaningful engraving or monogram to your leather creation.',
          ],
        },
      ],
    },
    contactus: {
      title: 'Contact Us',
      description: 'Reach Kapsy customer care for orders, delivery questions, returns, or product advice.',
      sections: [
        {
          heading: "Kapsy's Customer Care Team",
          paragraphs: [
            'Our Customer Care team is happy to assist you with product questions, online orders, delivery updates, returns, and exchanges. We are available every day from 8:00 AM to 6:00 PM.',
          ],
        },
        {
          heading: 'Contact Information',
          paragraphs: ['Reach us directly through any of the channels below:'],
          showContactLinks: true,
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      description: 'How Kapsy collects, uses, and protects your personal information.',
      sections: [
        {
          heading: 'Introduction',
          paragraphs: [
            'Welcome to Kapsy. This Privacy Policy explains how we collect, use, and protect your personal information when you browse our website or place an order with us.',
          ],
        },
        {
          heading: 'Information We Collect',
          paragraphs: ['When you place an order on Kapsy, we only collect the personal details needed to fulfill it:'],
          bullets: ['Full name', 'Phone number', 'City and delivery address'],
          afterBullets: 'We use this information solely to process and deliver your order smoothly.',
        },
        {
          heading: 'How We Use Your Information',
          paragraphs: ['We use the information we collect to:'],
          bullets: [
            'Process, confirm, and fulfill your orders',
            'Send order confirmations and delivery updates',
            'Respond to your customer care inquiries',
            'Improve our store and services',
            'Send marketing updates if you opted into our newsletter',
          ],
          afterBullets:
            'Your personal information is never sold or disclosed to third parties, except to our delivery partner strictly to deliver your parcel.',
        },
        {
          heading: 'Payment Information & Security',
          paragraphs: [
            'We do not store credit card or banking details on our website. We apply appropriate security safeguards to prevent unauthorized access, disclosure, or alteration of your data.',
          ],
        },
        {
          heading: 'Contact Us',
          paragraphs: ['If you have any questions about this Privacy Policy or your personal data:'],
          showContactLinks: true,
        },
      ],
    },
    terms: {
      title: 'Terms of Use',
      description: 'Terms and conditions governing use of the Kapsy Shop website.',
      sections: [
        {
          heading: 'Introduction',
          paragraphs: [
            'Welcome to Kapsy. By accessing or using our website, you agree to comply with these Terms of Use.',
          ],
        },
        {
          heading: 'Intellectual Property',
          paragraphs: [
            'All content on this website—including text, photography, graphics, logos, and code—is the intellectual property of Kapsy and protected by applicable laws. You may not reproduce or distribute any content without prior authorization.',
          ],
        },
        {
          heading: 'Use of Website',
          paragraphs: ['You agree to use this website solely for lawful purposes. Prohibited activities include:'],
          bullets: [
            'Uploading or transmitting unlawful, harmful, or offensive content',
            'Impersonating any individual or entity',
            'Disrupting website functionality or attempting unauthorized access',
          ],
        },
        {
          heading: 'Limitation of Liability & Updates',
          paragraphs: [
            'While we strive to keep all information accurate, Kapsy is not liable for indirect or consequential damages arising from use of the website or external links. We may update these Terms from time to time.',
          ],
        },
        {
          heading: 'Contact Us',
          paragraphs: ['If you have any questions regarding these Terms of Use:'],
          showContactLinks: true,
        },
      ],
    },
    shipping: {
      title: 'Shipping & Returns',
      description: 'Shipping rates across Morocco (30 dhs, free on orders over 500 dhs) and Kapsy return policy.',
      sections: [
        {
          heading: 'Shipping Rates Across Morocco',
          paragraphs: [
            'Standard doorstep delivery across Morocco is 30 dhs, whether you are in a major city or a smaller town.',
            'Shipping is completely free if and only if the subtotal of the items in your order is strictly greater than 500 dhs.',
          ],
          bullets: [
            'Orders up to 500 dhs (≤ 500 dhs): 30 dhs shipping fee',
            'Orders strictly above 500 dhs (> 500 dhs): Free shipping (0 dhs)',
          ],
        },
        {
          heading: 'Fast & Reliable 48h Delivery',
          paragraphs: [
            'We strive to deliver your parcel within 48 hours in over 95% of cases via our trusted delivery partners.',
          ],
        },
        {
          heading: 'Free Immediate Returns',
          paragraphs: [
            'You may inspect your parcel upon delivery: if you spot any issue at handover, immediate return is completely free. Once accepted upon delivery, subsequent returns are at the customer’s expense.',
          ],
        },
        {
          heading: 'Current Shipping Coverage',
          paragraphs: [
            'We currently ship exclusively within Morocco and are actively working to expand to international destinations soon.',
          ],
        },
        {
          heading: 'Gift-Ready Packaging',
          paragraphs: [
            'Every order arrives in an elegant gift-ready case so gifting a Kapsy piece is effortless.',
          ],
        },
      ],
    },
    payment: {
      title: 'Payment Policies',
      description: 'Accepted payment methods at Kapsy Shop: Cash on Delivery and Bank Transfer.',
      sections: [
        {
          heading: '1. Cash on Delivery',
          paragraphs: [
            'At Kapsy, we believe in convenience and trust. You can pay in cash directly to the courier when your order arrives at your doorstep.',
          ],
          bullets: [
            'Select "Cash on Delivery" when checking out.',
            'Our team confirms your address and dispatches 48h delivery.',
            'Inspect your parcel upon delivery and pay in cash.',
          ],
        },
        {
          heading: '2. Bank Transfer (via Kapsy WhatsApp Agent)',
          paragraphs: [
            'We also accept bank transfers—ideal when sending a gift directly to a recipient or paying remotely. For security, our RIB is never published publicly on the website.',
          ],
          bullets: [
            'Select "Bank Transfer (Virement)" during checkout.',
            'Click the WhatsApp button shown after placing your order to reach a Kapsy agent.',
            'Our agent sends you the official Kapsy RIB document; send back your transfer receipt to ship immediately.',
          ],
          showBankRib: true,
        },
        {
          heading: 'Need Help?',
          paragraphs: ['Reach out via email or WhatsApp if you have any payment questions:'],
          showContactLinks: true,
        },
      ],
    },
  },
  track: {
    title: 'Track Your Order',
    subtitle:
      'Enter your unique tracking code (e.g. KPS-7X9M-2Q4A) to check your real-time order status.',
    inputLabel: 'Tracking code',
    inputPlaceholder: 'e.g. KPS-7X9M-2Q4A',
    submit: 'Track',
    searching: 'Searching...',
    notFound: 'No order found with this code. Please double-check the tracking code you received.',
    privacyNotice:
      'Privacy protected: no personal information (name, phone, address) is displayed without signing in.',
    orderNumber: 'Order',
    trackingCode: 'Tracking code',
    placedOn: 'Placed on',
    shippedOn: 'Shipped on',
    deliveredOn: 'Delivered on',
    paymentMethod: 'Payment',
    cod: 'Cash on Delivery',
    bankTransfer: 'Bank Transfer',
    itemsTitle: 'Order Items',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    shippingFree: 'Free',
    total: 'Total',
    carrierButton: 'Track parcel on carrier website',
    carrierPending: 'The delivery company tracking link will appear here once your order is shipped.',
    signInPrompt: 'Have a Kapsy account?',
    signInLink: 'Sign in to view all your orders',
    statuses: {
      new: 'Received',
      confirmed: 'Confirmed',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
  },
  account: {
    title: 'My Kapsy Account',
    subtitle: 'Sign in or create an account to view your order history and track active deliveries.',
    signInTab: 'Sign In',
    registerTab: 'Register',
    emailLabel: 'Email address',
    passwordLabel: 'Password',
    fullNameLabel: 'Full name',
    signInButton: 'Sign In',
    registerButton: 'Create Account',
    signingIn: 'Signing in...',
    registering: 'Creating...',
    checkEmailNotice:
      'Account created! Please check your inbox to verify your email address, then sign in.',
    passwordTooShort: 'Password must be at least 6 characters long.',
    trackWithoutAccount: 'Ordered as a guest?',
    trackWithoutAccountCta: 'Track with a unique code',
    ordersTab: 'My Orders',
    profileTab: 'Delivery Details',
    signOut: 'Sign Out',
    noOrdersTitle: 'No orders yet',
    noOrdersDesc:
      'Orders you place while signed in appear here automatically, or link a previous guest order using its tracking code.',
    browseShop: 'Browse Shop',
    claimTitle: 'Link a guest order to your account',
    claimPlaceholder: 'Tracking code (e.g. KPS-7X9M-2Q4A)',
    claimButton: 'Link Order',
    claimSuccess: 'Order linked to your account!',
    profileTitle: 'Saved Delivery Details',
    profileSubtitle: 'These details automatically pre-fill your checkout form on future orders.',
    saveProfile: 'Save Details',
    profileSaved: 'Details saved!',
    deliveryAddress: 'Delivery',
    carrierButton: 'Track on carrier site',
    copyCode: 'Copy code',
    copiedCode: 'Copied!',
  },
  notFound: {
    title: 'Page Not Found',
    description: "Sorry, the page you're looking for doesn't exist or has been moved.",
    backHome: 'Back to Home',
  },
};

const ar: Dictionary = {
  meta: {
    siteTitle: 'كابسي شوب — أساور ومحافظ جلدية مصنوعة يدوياً',
    siteDescription:
      'اكتشف أساور ومحافظ من الجلد الطبيعي المصنوع يدوياً في المغرب. توصيل خلال 48 ساعة (30 د.م. ومجاني للطلبات فوق 500 د.م.) والدفع عند الاستلام.',
    productsTitle: 'المتجر | كابسي شوب',
    productsDescription:
      'تصفح مجموعتنا الحرفية من الأساور والمحافظ الجلدية المصنوعة يدوياً في المغرب.',
    cartTitle: 'السلة وإتمام الطلب | كابسي شوب',
    cartDescription:
      'أكمل طلبك من كابسي مع توصيل خلال 48 ساعة في جميع أنحاء المغرب (30 د.م.، ومجاني فوق 500 د.م.).',
  },
  nav: {
    home: 'الرئيسية',
    shop: 'المتجر',
    track: 'تتبع الطلب',
    account: 'حسابي',
    about: 'من نحن',
    contact: 'اتصل بنا',
    cartLabel: 'فتح السلة',
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
    switchLanguage: 'تغيير اللغة',
    toggleDarkMode: 'تغيير الوضع الليلي',
  },
  home: {
    badge: 'جلد طبيعي مصنوع يدوياً · المغرب',
    heroTitle: 'ليس مجرد سوار',
    heroSubtitle: 'بل هو لمسة قوة وأناقة',
    heroDescription:
      'أساور ومحافظ من الجلد الطبيعي الفاخر مصنوعة يدوياً على أيدي حرفيين مغاربة شغوفين، مصممة لتمنح إطلالتك اليومية تميزاً يدوم.',
    ctaShop: 'تسوق الآن',
    ctaStory: 'قصتنا وحرفتنا',
    features: {
      craftTitle: 'صناعة يدوية 100% في المغرب',
      craftDesc: 'جلد طبيعي مختار بعناية وتشطيب حرفي دقيق مصمم ليدوم لسنوات.',
      deliveryTitle: 'توصيل خلال 48 ساعة · مجاني فوق 500 د.م.',
      deliveryDesc:
        'شحن سريع إلى باب منزلك في جميع أنحاء المغرب بـ 30 د.م.، ومجاني عند تجاوز قيمة المنتجات 500 د.م.',
      codTitle: 'الدفع عند الاستلام',
      codDesc: 'اطلب بكل ثقة وادفع نقداً عند استلام طلبك ومعاينته.',
    },
    featuredTitle: 'قطعنا المختارة',
    featuredSubtitle: 'أبرز إبداعاتنا الجلدية الأكثر طلباً.',
    viewAll: 'عرض المجموعة كاملة',
    bannerEyebrow: 'الحرفية المغربية الأصيلة',
    bannerTitle: 'الجلد الحرفي الفاخر على معصمك',
    bannerDesc:
      'كل قطعة من كابسي تُصنع بعناية فائقة وتصلك في علبة أنيقة جاهزة للإهداء — مثالية لنفسك أو كهدية مميزة لمن تحب.',
    bannerCta: 'استكشف المجموعة',
  },
  products: {
    heroEyebrow: 'مجموعة كابسي',
    heroTitle: 'الجلد الحرفي الفاخر على معصمك',
    heroDesc:
      'أساور ومحافظ جلدية عالية الجودة، مصنوعة يدوياً على أيدي حرفيين شغوفين. قطع فريدة، متينة وأنيقة، مصممة لترافقك عبر الزمن.',
    collectionTitle: 'تصفح المجموعة',
    searchPlaceholder: 'ابحث عن منتج، لون، أو مادة...',
    filtersButton: 'الفلاتر',
    filtersTitle: 'تصفية حسب',
    clearFilters: 'مسح الفلاتر',
    priceRange: 'الميزانية',
    allPrices: 'كل الأسعار',
    under200: 'أقل من 200 د.م.',
    between200And400: '200 – 400 د.م.',
    over400: 'أكثر من 400 د.م.',
    outOfStock: 'نفد المخزون',
    filterAll: 'الكل',
    filterBracelet: 'الأساور',
    filterWallet: 'المحافظ',
    sortLabel: 'ترتيب حسب',
    sortPriceAsc: 'السعر: من الأقل إلى الأعلى',
    sortPriceDesc: 'السعر: من الأعلى إلى الأقل',
    sortName: 'الاسم (أ – ي)',
    itemsCount: 'منتجات',
    allCategories: 'عرض الكل',
    addToCart: 'إضافة إلى السلة',
    addedToCart: 'تمت الإضافة!',
    viewProduct: 'عرض المنتج',
    emptyTitle: 'لم يتم العثور على منتجات',
    emptyDesc: 'جرّب اختيار فئة أخرى أو عد قريباً لاكتشاف إصداراتنا الجديدة.',
    resetFilter: 'عرض الكل',
  },
  productDetail: {
    breadcrumbHome: 'الرئيسية',
    breadcrumbShop: 'المتجر',
    colors: 'الألوان',
    selectColor: 'اختر اللون',
    materials: 'المواد',
    size: 'المقاس',
    quantity: 'الكمية',
    addToCart: 'إضافة إلى السلة',
    outOfStock: 'غير متوفر حالياً',
    inStock: 'متوفر',
    zoomPhoto: 'تكبير الصورة',
    closeLightbox: 'إغلاق',
    relatedTitle: 'قد يعجبك أيضاً',
    relatedSubtitle: 'إبداعات جلدية أخرى من مجموعتنا.',
    notFoundTitle: 'المنتج غير موجود',
    notFoundDesc: 'هذا المنتج غير موجود أو لم يعد متوفراً في متجرنا حالياً.',
    backToShop: 'العودة إلى المتجر',
    trustDelivery: 'توصيل خلال 48 ساعة في المغرب (30 د.م. · مجاني فوق 500 د.م.)',
    trustCod: 'الدفع نقداً عند الاستلام',
    trustReturns: 'إرجاع فوري مجاني عند الاستلام',
  },
  cart: {
    drawerTitle: 'سلة التسوق',
    pageTitle: 'سلة التسوق',
    pageSubtitle: 'راجع منتجاتك وأدخل معلومات التوصيل لإتمام طلبك.',
    emptyTitle: 'سلة التسوق فارغة',
    emptyDesc: 'تصفح مجموعتنا من الأساور والمحافظ المصنوعة يدوياً لاختيار قطعتك المفضلة.',
    browseProducts: 'تصفح المنتجات',
    remove: 'إزالة',
    clearCart: 'إفراغ السلة',
    subtotal: 'المجموع الفرعي',
    shipping: 'التوصيل',
    shippingFree: 'مجاني',
    freeShippingUnlocked: 'مبروك! حصلت على توصيل مجاني (أكثر من 500 د.م.)',
    freeShippingRemainingPrefix: 'أضف',
    freeShippingRemainingSuffix: 'للاستفادة من التوصيل المجاني (أكثر من 500 د.م.)',
    total: 'المبلغ الإجمالي للدفع',
    goToCheckout: 'إتمام الطلب',
    continueShopping: 'متابعة التسوق',
    closeDrawer: 'إغلاق السلة',
    formTitle: 'معلومات التوصيل',
    paymentBadge: 'الدفع عند الاستلام (نقداً)',
    fullName: 'الاسم الكامل',
    fullNamePlaceholder: 'أدخل اسمك الكامل',
    phone: 'رقم الهاتف',
    phonePlaceholder: 'مثال: 06 12 34 56 78',
    city: 'المدينة',
    cityPlaceholder: 'اختر مدينتك',
    address: 'عنوان التوصيل الكامل',
    addressPlaceholder: 'الحي، الشارع، العمارة ورقم الشقة...',
    comment: 'تعليق أو ملاحظة (اختياري)',
    commentPlaceholder: 'تعليمات التوصيل، الوقت المناسب، ملاحظة للهدية...',
    submitOrder: 'تأكيد الطلب',
    submittingOrder: 'جارٍ إرسال الطلب...',
    errorGeneric: 'حدث خطأ أثناء إرسال طلبك. يرجى المحاولة مرة أخرى أو التواصل معنا عبر واتساب.',
    errorInvalidPhone: 'يرجى إدخال رقم هاتف صحيح.',
    modalTitle: 'تم تأكيد طلبك بنجاح',
    modalMessage:
      'شكراً لطلبك من كابسي! سيتواصل معك أحد أعضاء فريقنا قريباً جداً لتأكيد تفاصيل التوصيل.',
    modalBankTransferNote:
      'لإتمام طلبك عبر التحويل البنكي، اضغط على زر واتساب أدناه وسيرسل لك أحد مستشاري كابسي وثيقة الـ RIB الرسمية فوراً.',
    modalClose: 'العودة إلى المتجر',
    trackingCodeLabel: 'رمز التتبع الفريد',
    copyTrackingCode: 'نسخ الرمز',
    copiedTrackingCode: 'تم النسخ!',
    trackOrderCta: 'تتبع طلبي',
    guestTrackingHint:
      'احتفظ بهذا الرمز الفريد لتتبع حالة طلبك في أي وقت حتى بدون إنشاء حساب.',
    loggedInPrefillBadge: 'تم تعبئة معلوماتك تلقائياً من حسابك',
    payment: {
      sectionTitle: 'طريقة الدفع والإجراءات',
      sectionSubtitle: 'اختر وسيلة الدفع الأنسب لك لإتمام الطلب.',
      procedureHeading: 'خطوات الدفع:',
      selectedLabel: 'طريقة الدفع',
      cod: {
        title: 'الدفع عند الاستلام',
        badge: 'نقداً',
        description: 'ادفع نقداً مباشرة للموزع عند استلام طلبك ومعاينته.',
        steps: [
          'أدخل معلومات التوصيل الخاصة بك وقم بتأكيد الطلب.',
          'يتواصل معك فريقنا قريباً لتأكيد التوصيل خلال 48 ساعة.',
          'افحص طلبك عند الاستلام ثم ادفع المبلغ نقداً للموزع.',
        ],
      },
      bankTransfer: {
        title: 'التحويل البنكي (Virement)',
        badge: 'آمن',
        description: 'خيار مثالي لإرسال هدية مباشرة أو للدفع عن بُعد عبر التحويل البنكي.',
        steps: [
          'أكمل طلبك بإدخال معلومات التوصيل وتأكيده.',
          'اضغط على زر واتساب بعد تأكيد الطلب ليرسل لك أحد مستشاري كابسي وثيقة الـ RIB الرسمية.',
          'قم بالتحويل وأرسل الإيصال في نفس محادثة واتساب ليتم شحن طلبك فوراً.',
        ],
        whatsappCardTitle: 'إرسال وثيقة الـ RIB بشكل خاص عبر مستشار كابسي',
        whatsappCardDesc:
          'لدواعي الأمان، لا يتم عرض رقم الحساب البنكي (RIB) بشكل علني في الموقع. بعد تأكيد طلبك، تواصل معنا عبر واتساب وسيرسل لك فريقنا وثيقة الـ RIB مباشرة.',
        requestRibWhatsapp: 'الحصول على RIB كابسي عبر واتساب',
        whatsappPrefill:
          'مرحباً كابسي، قمت للتو بتقديم طلب عبر التحويل البنكي وأرغب في الحصول على وثيقة الـ RIB الرسمية:',
      },
    },
  },
  footer: {
    followInstagram: 'تابعنا على إنستغرام',
    brandHeading: 'العلامة',
    infoHeading: 'معلومات',
    newsletterHeading: 'اشترك في النشرة البريدية',
    newsletterPlaceholder: 'أدخل بريدك الإلكتروني',
    newsletterSubmit: 'اشتراك',
    newsletterSubmitting: '...',
    newsletterHint: 'كن أول من يعرف عن الإصدارات الجديدة والعروض الحصرية.',
    newsletterSuccessTitle: 'تم الاشتراك بنجاح',
    newsletterSuccessMessage:
      'شكراً لانضمامك إلى مجتمع كابسي! ستصلك أخبار أحدث إبداعاتنا وعروضنا الحصرية.',
    newsletterError: 'تعذر حفظ اشتراكك حالياً. يرجى المحاولة لاحقاً.',
    close: 'إغلاق',
    madeBy: 'تطوير',
    rights: 'جميع الحقوق محفوظة.',
  },
  infoNav: {
    about: 'من نحن',
    contactus: 'اتصل بنا',
    privacy: 'سياسة الخصوصية',
    terms: 'شروط الاستخدام',
    shipping: 'الشحن والإرجاع',
    payment: 'سياسة الدفع',
  },
  infoPages: {
    about: {
      title: 'عن كابسي',
      description: 'تعرف على قصة علامة كابسي المغربية وشغفها بصناعة الإكسسوارات الجلدية اليدوية.',
      sections: [
        {
          heading: 'شغف بالحرفية الجلدية الأصيلة',
          paragraphs: [
            'في كابسي، نفخر بصناعة إكسسوارات جلدية يدوية فاخرة تجمع بين الأناقة، التميز، والمتانة. من الأساور اللافتة إلى المحافظ الراقية، تُصمم وتُصنع كل قطعة بعناية فائقة في قلب المغرب باستخدام أجود أنواع الجلد الطبيعي.',
          ],
        },
        {
          heading: 'التزام لا يقبل المساومة بالجودة',
          paragraphs: [
            'الجودة هي جوهر كل ما نقوم به. يتم اختيار كل خامة بعناية ويكرّس حرفيونا المهرة خبرتهم للعناية بأدق التفاصيل، لتصلك قطعة جلدية تحتفظ برونقها وأناقتها لسنوات طويلة.',
          ],
        },
        {
          heading: 'تصاميم عصرية للرجل الحديث',
          paragraphs: [
            'تجمع تصاميمنا بين سحر الكلاسيكية وروح العصر. سواء كنت تبحث عن قطعة بارزة أو لمسة راقية تكمل بها إطلالتك، ستجد في مجموعتنا ما يعكس شخصيتك.',
          ],
        },
        {
          heading: 'التزام بالاستدامة والمسؤولية',
          paragraphs: [
            'نحرص على اختيار خامات متينة واعتماد أساليب إنتاج حرفية مسؤولة تضمن عمرًا طويلاً لكل قطعة وتقلل من الأثر البيئي.',
          ],
        },
        {
          heading: 'تغليف أنيق جاهز للإهداء',
          paragraphs: [
            'تصلك كل قطعة من كابسي في علبة فاخرة ومرتبة بعناية، لتكون جاهزة للإهداء مباشرة لمن تحب.',
          ],
        },
        {
          heading: 'التخصيص — بصمتك الخاصة على الجلد',
          paragraphs: [
            'نعمل قريباً على إطلاق خدمة التخصيص والنقش حسب الطلب لتتمكن من إضافة أحرفك الأولى أو لمستك الشخصية على قطعتك الجلدية.',
          ],
        },
      ],
    },
    contactus: {
      title: 'اتصل بنا',
      description: 'تواصل مع فريق خدمة عملاء كابسي للاستفسار عن المنتجات أو الطلبات أو التوصيل.',
      sections: [
        {
          heading: 'فريق خدمة عملاء كابسي',
          paragraphs: [
            'يسعد فريقنا بمساعدتك في جميع استفساراتك حول المنتجات، الطلبات عبر الإنترنت، التوصيل، الإرجاع أو الاستبدال. نحن متواجدون يومياً من الساعة 8 صباحاً حتى 6 مساءً.',
          ],
        },
        {
          heading: 'معلومات التواصل المباشر',
          paragraphs: ['اختر وسيلة التواصل الأنسب لك:'],
          showContactLinks: true,
        },
      ],
    },
    privacy: {
      title: 'سياسة الخصوصية',
      description: 'كيف تقوم كابسي بجمع واستخدام وحماية معلوماتك الشخصية.',
      sections: [
        {
          heading: 'مقدمة',
          paragraphs: [
            'مرحباً بك في كابسي. توضح سياسة الخصوصية هذه كيفية جمع معلوماتك الشخصية واستخدامها وحمايتها عند تصفح موقعنا أو تقديم طلب شراء.',
          ],
        },
        {
          heading: 'المعلومات التي نجمعها',
          paragraphs: ['عند إجراء طلب عبر كابسي، نجمع فقط المعلومات الضرورية لتنفيذ طلبك:'],
          bullets: ['الاسم الكامل', 'رقم الهاتف', 'المدينة وعنوان التوصيل'],
          afterBullets: 'نستخدم هذه البيانات حصرياً لمعالجة طلبك وتوصيله إليك بأفضل شكل ممكن.',
        },
        {
          heading: 'كيف نستخدم معلوماتك',
          paragraphs: ['نستخدم البيانات التي نجمعها للأغراض التالية:'],
          bullets: [
            'معالجة وتأكيد وتوصيل طلباتك',
            'إرسال تحديثات حول حالة الطلب والتوصيل',
            'الرد على استفساراتك وطلبات خدمة العملاء',
            'تحسين متجرنا وجودة خدماتنا',
            'إرسال أخبارنا وعروضنا في حال اشتراكك في النشرة البريدية',
          ],
          afterBullets:
            'لا يتم بيع معلوماتك الشخصية أو مشاركتها مع أي طرف ثالث باستثناء شركة التوصيل بغرض إيصال طلبك.',
        },
        {
          heading: 'معلومات الدفع والأمان',
          paragraphs: [
            'لا نقوم بتخزين أي بيانات بطاقات بنكية على موقعنا، ونتخذ الإجراءات الأمنية المناسبة لحماية بياناتك من أي وصول غير مصرح به.',
          ],
        },
        {
          heading: 'تواصل معنا',
          paragraphs: ['لأي استفسار حول سياسة الخصوصية أو بياناتك الشخصية:'],
          showContactLinks: true,
        },
      ],
    },
    terms: {
      title: 'شروط الاستخدام',
      description: 'الشروط والأحكام المنظمة لاستخدام موقع كابسي شوب.',
      sections: [
        {
          heading: 'مقدمة',
          paragraphs: [
            'مرحباً بك في كابسي. بدخولك إلى هذا الموقع أو استخدامه فإنك توافق على الالتزام بشروط الاستخدام الموضحة أدناه.',
          ],
        },
        {
          heading: 'الملكية الفكرية',
          paragraphs: [
            'جميع المحتويات المعروضة على هذا الموقع من نصوص وصور وشعارات وتصاميم مملوكة لعلامة كابسي ومحمية بموجب القوانين المعمول بها. لا يجوز نسخها أو إعادة توزيعها دون إذن مسبق.',
          ],
        },
        {
          heading: 'استخدام الموقع',
          paragraphs: ['تتعهد باستخدام الموقع لأغراض مشروعة فقط، ويُحظر على وجه الخصوص:'],
          bullets: [
            'نشر أو إرسال أي محتوى غير قانوني أو ضار أو مسيء',
            'انتحال شخصية أي فرد أو جهة',
            'محاولة تعطيل الموقع أو الوصول غير المصرح به إلى خوادمه',
          ],
        },
        {
          heading: 'حدود المسؤولية والتعديلات',
          paragraphs: [
            'نحرص على دقة المعلومات المعروضة وتحديثها باستمرار، ولا تتحمل كابسي أي مسؤولية عن أضرار غير مباشرة قد تنجم عن استخدام الموقع أو الروابط الخارجية. نحتفظ بحق تحديث هذه الشروط في أي وقت.',
          ],
        },
        {
          heading: 'الاستفسارات',
          paragraphs: ['لأي سؤال يتعلق بشروط الاستخدام:'],
          showContactLinks: true,
        },
      ],
    },
    shipping: {
      title: 'الشحن والإرجاع',
      description: 'تكاليف التوصيل في المغرب (30 د.م. ومجاني للطلبات فوق 500 د.م.) وسياسة الإرجاع لدى كابسي.',
      sections: [
        {
          heading: 'تكاليف التوصيل في جميع أنحاء المغرب',
          paragraphs: [
            'تبلغ رسوم التوصيل 30 د.م. إلى باب منزلك في جميع مدن ومناطق المغرب.',
            'يصبح التوصيل مجانياً بالكامل إذا وفقط إذا تجاوز مجموع أسعار المنتجات في طلبك 500 د.م. (أكبر تماماً من 500 د.م.).',
          ],
          bullets: [
            'الطلبات التي تساوي أو تقل عن 500 د.م.: رسوم التوصيل 30 د.م.',
            'الطلبات التي تتجاوز 500 د.م.: توصيل مجاني (0 د.م.)',
          ],
        },
        {
          heading: 'توصيل سريع وموثوق خلال 48 ساعة',
          paragraphs: [
            'نحرص على إيصال طلبك خلال 48 ساعة في أكثر من 95% من الحالات بالتعاون مع شركة توصيل محترفة وموثوقة.',
          ],
        },
        {
          heading: 'إرجاع فوري مجاني عند الاستلام',
          paragraphs: [
            'يمكنك فحص طلبك عند استلامه: في حال وجود أي ملاحظة لحظة التسليم يكون الإرجاع الفوري مجانياً بالكامل. وبعد قبول الطلب عند الاستلام، تكون تكاليف أي إرجاع لاحق على عاتق الزبون.',
          ],
        },
        {
          heading: 'نطاق التوصيل الحالي',
          paragraphs: [
            'تتوفر خدمة الشحن حالياً داخل المغرب فقط، ونعمل على توسيع خدماتنا قريباً لتشمل الشحن الدولي.',
          ],
        },
        {
          heading: 'تغليف هدايا كابسي',
          paragraphs: [
            'يصل كل طلب في علبة أنيقة وجاهزة للإهداء لتمنح أحباءك تجربة استثنائية دون عناء.',
          ],
        },
      ],
    },
    payment: {
      title: 'سياسة الدفع',
      description: 'وسائل الدفع المعتمدة في كابسي شوب: الدفع عند الاستلام والتحويل البنكي.',
      sections: [
        {
          heading: '1. الدفع عند الاستلام (نقداً)',
          paragraphs: [
            'في كابسي نضع راحتك وثقتك في المقام الأول، حيث يمكنك الدفع نقداً مباشرة للموزع عند وصول طلبك.',
          ],
          bullets: [
            'اختر «الدفع عند الاستلام» عند تأكيد السلة.',
            'يتواصل معك فريقنا لتأكيد العنوان والشحن خلال 48 ساعة.',
            'عاين طلبك عند الاستلام ثم ادفع نقداً.',
          ],
        },
        {
          heading: '2. التحويل البنكي (عبر مستشار كابسي على واتساب)',
          paragraphs: [
            'نوفر أيضاً إمكانية الدفع عبر التحويل البنكي، وهو مثالي لإرسال هدية مباشرة أو للدفع عن بُعد. لحماية بياناتنا، لا يُعرض الـ RIB علناً على الموقع.',
          ],
          bullets: [
            'اختر «التحويل البنكي» عند إتمام طلبك.',
            'اضغط على رابط واتساب الذي يظهر بعد تأكيد الطلب للتواصل مع أحد مستشارينا.',
            'سيرسل لك فريقنا وثيقة الـ RIB الرسمية، ثم أرسل إيصال التحويل لتأكيد الشحن الفوري.',
          ],
          showBankRib: true,
        },
        {
          heading: 'هل لديك استفسار؟',
          paragraphs: ['تواصل معنا عبر البريد الإلكتروني أو واتساب لأي سؤال حول الدفع:'],
          showContactLinks: true,
        },
      ],
    },
  },
  track: {
    title: 'تتبع طلبك',
    subtitle: 'أدخل رمز التتبع الفريد (مثال: KPS-7X9M-2Q4A) لمعرفة حالة طلبك لحظة بلحظة.',
    inputLabel: 'رمز التتبع',
    inputPlaceholder: 'مثال: KPS-7X9M-2Q4A',
    submit: 'تتبع',
    searching: 'جارٍ البحث...',
    notFound: 'لم يتم العثور على طلب بهذا الرمز. يرجى التأكد من الرمز الذي استلمته عند الطلب.',
    privacyNotice:
      'حماية الخصوصية: لا يتم عرض أي معلومات شخصية (الاسم، الهاتف، العنوان) بدون تسجيل الدخول.',
    orderNumber: 'الطلب',
    trackingCode: 'رمز التتبع',
    placedOn: 'تاريخ الطلب',
    shippedOn: 'تاريخ الشحن',
    deliveredOn: 'تاريخ التوصيل',
    paymentMethod: 'الدفع',
    cod: 'الدفع عند الاستلام',
    bankTransfer: 'التحويل البنكي',
    itemsTitle: 'المنتجات المطلوبة',
    subtotal: 'المجموع الفرعي',
    shipping: 'التوصيل',
    shippingFree: 'مجاني',
    total: 'الإجمالي',
    carrierButton: 'تتبع الطرد لدى شركة التوصيل',
    carrierPending: 'سيظهر رابط تتبع شركة التوصيل هنا بمجرد شحن طلبك.',
    signInPrompt: 'هل لديك حساب في كابسي؟',
    signInLink: 'سجّل الدخول لعرض جميع طلباتك',
    statuses: {
      new: 'تم الاستلام',
      confirmed: 'مؤكد',
      shipped: 'تم الشحن',
      delivered: 'تم التوصيل',
      cancelled: 'ملغى',
    },
  },
  account: {
    title: 'حسابي في كابسي',
    subtitle: 'سجّل الدخول أو أنشئ حساباً لمتابعة طلباتك السابقة والحالية بكل سهولة.',
    signInTab: 'تسجيل الدخول',
    registerTab: 'إنشاء حساب',
    emailLabel: 'البريد الإلكتروني',
    passwordLabel: 'كلمة المرور',
    fullNameLabel: 'الاسم الكامل',
    signInButton: 'دخول',
    registerButton: 'إنشاء حساب',
    signingIn: 'جارٍ الدخول...',
    registering: 'جارٍ الإنشاء...',
    checkEmailNotice:
      'تم إنشاء الحساب! يرجى التحقق من بريدك الإلكتروني لتأكيد حسابك ثم تسجيل الدخول.',
    passwordTooShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
    trackWithoutAccount: 'طلبت بدون حساب؟',
    trackWithoutAccountCta: 'تتبع الطلب بالرمز الفريد',
    ordersTab: 'طلباتي',
    profileTab: 'معلومات التوصيل',
    signOut: 'تسجيل الخروج',
    noOrdersTitle: 'لا توجد طلبات مسجلة بعد',
    noOrdersDesc:
      'ستظهر طلباتك الجديدة هنا تلقائياً، أو يمكنك ربط طلب سابق عبر رمز التتبع الفريد.',
    browseShop: 'تصفح المتجر',
    claimTitle: 'ربط طلب سابق بدون حساب',
    claimPlaceholder: 'رمز التتبع (مثال: KPS-7X9M-2Q4A)',
    claimButton: 'ربط الطلب',
    claimSuccess: 'تم ربط الطلب بحسابك بنجاح!',
    profileTitle: 'معلومات التوصيل المحفوظة',
    profileSubtitle: 'يتم استخدام هذه المعلومات لتعبئة السلة تلقائياً في طلباتك القادمة.',
    saveProfile: 'حفظ المعلومات',
    profileSaved: 'تم حفظ المعلومات بنجاح!',
    deliveryAddress: 'التوصيل',
    carrierButton: 'تتبع لدى شركة التوصيل',
    copyCode: 'نسخ الرمز',
    copiedCode: 'تم النسخ!',
  },
  notFound: {
    title: 'الصفحة غير موجودة',
    description: 'عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.',
    backHome: 'العودة إلى الرئيسية',
  },
};

const dictionaries: Record<Locale, Dictionary> = { fr, en, ar };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.fr;
}

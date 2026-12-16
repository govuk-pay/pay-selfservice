'use strict'

const generateRoute = require('./utils/generate-route')
const formattedPathFor = require('@utils/replace-params-in-path')

const keys = {
  ENVIRONMENT_ID: 'environmentId',
  SERVICE_EXTERNAL_ID: 'serviceExternalId',
  GATEWAY_ACCOUNT_EXTERNAL_ID: 'gatewayAccountExternalId',
  ACCOUNT_TYPE: 'accountType',
}

module.exports = {
  keys,
  account: {
    root: `/account/:${keys.GATEWAY_ACCOUNT_EXTERNAL_ID}`,
    credentials: {
      index: '/your-psp/:credentialId/credentials',
      edit: '/your-psp/:credentialId/credentials/edit',
    },
    dashboard: {
      index: '/dashboard',
    },
    defaultBillingAddressCountry: {
      index: '/default-billing-address-country',
    },
    digitalWallet: {
      applePay: '/digital-wallet/apple-pay',
      googlePay: '/digital-wallet/google-pay',
    },
    emailNotifications: {
      index: '/email-notifications',
      indexRefundTabEnabled: '/email-notifications-refund',
      edit: '/email-notifications/edit',
      confirm: '/email-notifications/confirm',
      update: '/email-notifications/update',
      off: '/email-notifications/off',
      collection: '/email-settings-collection',
      confirmation: '/email-settings-confirmation',
      refund: '/email-settings-refund',
    },
    notificationCredentials: {
      edit: '/your-psp/:credentialId/notification-credentials/edit',
      update: '/your-psp/:credentialId/notification-credentials',
    },
    paymentTypes: {
      index: '/payment-types',
    },
    prototyping: {
      demoService: {
        index: '/test-with-your-users',
        links: '/test-with-your-users/links',
        create: '/test-with-your-users/create',
        confirm: '/test-with-your-users/confirm',
        disable: '/test-with-your-users/links/disable/:productExternalId',
      },
      demoPayment: {
        goToTransaction: '/make-a-demo-payment/:productExternalId/go-to-transactions',
      },
    },
    settings: {
      index: '/settings',
    },
    stripe: {
      addPspAccountDetails: '/stripe/add-psp-account-details',
    },
    switchPSP: {
      index: '/switch-psp',
      flex: '/switch-psp/:credentialId/flex',
      credentialsWithGatewayCheck: '/switch-psp/:credentialId/credentials-with-gateway-check',
      verifyPSPIntegrationPayment: '/switch-psp/verify-psp-integration',
      receiveVerifyPSPIntegrationPayment: '/switch-psp/verify-psp-integration/callback',
      organisationUrl: '/switch-psp/:credentialId/organisation-url',
      stripeSetup: {
        bankDetails: '/switch-psp/:credentialId/bank-details',
        responsiblePerson: '/switch-psp/:credentialId/responsible-person',
        vatNumber: '/switch-psp/:credentialId/vat-number',
        companyNumber: '/switch-psp/:credentialId/company-number',
        director: '/switch-psp/:credentialId/director',
        checkOrgDetails: '/switch-psp/:credentialId/check-organisation-details',
        updateOrgDetails: '/switch-psp/:credentialId/update-organisation-details',
        governmentEntityDocument: '/switch-psp/:credentialId/government-entity-document',
      },
    },
    toggleBillingAddress: {
      index: '/billing-address',
    },
    toggleMotoMaskCardNumberAndSecurityCode: {
      cardNumber: '/moto-hide-card-number',
      securityCode: '/moto-hide-security-code',
    },
    transactions: {
      index: '/transactions',
      download: '/transactions/download',
      detail: '/transactions/:chargeId',
      refund: '/transactions/:chargeId/refund',
    },
    yourPsp: {
      index: '/your-psp/:credentialId',
      flex: '/your-psp/:credentialId/flex',
      worldpay3dsFlex: '/your-psp/:credentialId/worldpay-3ds-flex',
      worldpayCredentialsWithGatewayCheck: '/your-psp/:credentialId/credentials-with-gateway-check/:merchantDetailsKey',
      stripeSetup: {
        bankDetails: '/your-psp/:credentialId/bank-details',
        responsiblePerson: '/your-psp/:credentialId/responsible-person',
        vatNumber: '/your-psp/:credentialId/vat-number',
        companyNumber: '/your-psp/:credentialId/company-number',
        governmentEntityDocument: '/your-psp/:credentialId/government-entity-document',
        director: '/your-psp/:credentialId/director',
        checkOrgDetails: '/your-psp/:credentialId/check-organisation-details',
        updateOrgDetails: '/your-psp/:credentialId/update-organisation-details',
      },
    },
  },
  simplifiedAccount: {
    root: `/service/:${keys.SERVICE_EXTERNAL_ID}/account/:${keys.ACCOUNT_TYPE}`,
    dashboard: {
      index: '/dashboard',
    },
    enterSandboxMode: {
      index: '/enter-sandbox-mode',
    },
    exitSandboxMode: {
      index: '/exit-sandbox-mode',
    },
    demoPayment: {
      index: '/demo-payment',
      edit: '/demo-payment/edit',
      mockCard: '/demo-payment/mock-card-number',
    },
    paymentLinks: {
      index: '/payment-links',
      create: '/payment-links/create',
      metadata: {
        add: '/payment-links/create/reporting-column',
        update: '/payment-links/create/reporting-column/:metadataKey',
      },
      addWelshServiceName: '/payment-links/create/add-welsh-service-name',
      reference: '/payment-links/reference',
      amount: '/payment-links/amount',
      edit: {
        index: '/payment-links/:productExternalId',
        information: '/payment-links/:productExternalId/edit/information',
        reference: '/payment-links/:productExternalId/edit/reference',
        amount: '/payment-links/:productExternalId/edit/amount',
        metadata: {
          add: '/payment-links/:productExternalId/add/reporting-column',
          update: '/payment-links/:productExternalId/edit/reporting-column/:metadataKey',
        },
      },
      review: '/payment-links/review',
      delete: '/payment-links/:productExternalId/delete',
      existingPaymentLink: '/payment-links/existing',
    },
    testWithYourUsers: {
      index: '/test-with-your-users',
      links: '/test-with-your-users/links',
      create: '/test-with-your-users/create',
      confirm: '/test-with-your-users/confirm',
      disable: '/test-with-your-users/links/disable/:productExternalId',
    },
    agreements: {
      index: '/agreements',
      detail: '/agreements/:agreementExternalId',
      cancel: '/agreements/:agreementExternalId/cancel',
    },
    transactions: {
      index: '/transactions',
      detail: '/transactions/:transactionExternalId',
      refund: '/transactions/:transactionExternalId/refund',
      downloadCsv: '/transactions/download-csv',
    },
    allServiceTransactions: {
      // the service ID must be known in order to get an individual transaction from Ledger
      // without using the override to ignore the account ID restriction
      detail: '/all-services/transactions/:transactionExternalId',
      refund: '/all-services/transactions/:transactionExternalId/refund',
    },
    settings: {
      index: '/settings',
      serviceName: {
        index: '/settings/service-name',
        edit: '/settings/service-name/edit',
        removeCy: '/settings/service-name/cy/remove',
      },
      emailNotifications: {
        index: '/settings/email-notifications',
        emailCollectionMode: '/settings/email-notifications/email-collection-mode',
        refundEmailToggle: '/settings/email-notifications/refund-email-toggle',
        paymentConfirmationEmailToggle: '/settings/email-notifications/payment-confirmation-email-toggle',
        templates: '/settings/email-notifications/templates',
        customParagraph: '/settings/email-notifications/templates/custom-paragraph',
        removeCustomParagraph: '/settings/email-notifications/templates/custom-paragraph/remove',
      },
      teamMembers: {
        index: '/settings/team-members',
        delete: '/settings/team-members/:externalUserId/delete',
        permission: '/settings/team-members/:externalUserId/permission',
        invite: '/settings/team-members/invite',
      },
      organisationDetails: {
        index: '/settings/organisation-details',
        edit: '/settings/organisation-details/edit',
      },
      stripeDetails: {
        index: '/settings/stripe-details',
        accountDetails: '/settings/stripe-details/account',
        bankDetails: '/settings/stripe-details/bank-details',
        responsiblePerson: {
          index: '/settings/stripe-details/responsible-person',
          homeAddress: '/settings/stripe-details/responsible-person/home-address',
          contactDetails: '/settings/stripe-details/responsible-person/contact-details',
          checkYourAnswers: '/settings/stripe-details/responsible-person/check-your-answers',
        },
        vatNumber: '/settings/stripe-details/vat-number',
        companyNumber: '/settings/stripe-details/company-number',
        director: '/settings/stripe-details/director',
        governmentEntityDocument: '/settings/stripe-details/government-entity-document',
        organisationDetails: {
          index: '/settings/stripe-details/organisation-details/index',
          update: '/settings/stripe-details/organisation-details/update',
        },
      },
      worldpayDetails: {
        index: '/settings/worldpay-details',
        flexCredentials: '/settings/worldpay-details/flex-credentials',
        oneOffCustomerInitiated: '/settings/worldpay-details/one-off-customer-initiated/:credentialExternalId',
        recurringCustomerInitiated: '/settings/worldpay-details/recurring-customer-initiated/:credentialExternalId',
        recurringMerchantInitiated: '/settings/worldpay-details/recurring-merchant-initiated/:credentialExternalId',
      },
      cardPayments: {
        index: '/settings/card-payments',
        collectBillingAddress: '/settings/card-payments/collect-billing-address',
        defaultBillingAddressCountry: '/settings/card-payments/default-billing-address-country',
        applePay: '/settings/card-payments/apple-pay',
        googlePay: '/settings/card-payments/google-pay',
        motoSecurity: {
          hideCardNumber: '/settings/card-payments/moto-security/hide-card-number',
          hideCardSecurityCode: '/settings/card-payments/moto-security/hide-card-security-code',
        },
      },
      cardTypes: {
        index: '/settings/card-types',
      },
      apiKeys: {
        index: '/settings/api-keys',
        create: {
          index: '/settings/api-keys/create',
          newKeyDetails: '/settings/api-keys/create/new-key-details',
        },
        edit: {
          changeName: '/settings/api-keys/:tokenLink/change-name',
        },
        revoke: {
          index: '/settings/api-keys/:tokenLink/revoke',
          revokedKeys: '/settings/api-keys/revoked-keys',
        },
      },
      webhooks: {
        index: '/settings/webhooks',
        create: '/settings/webhooks/create',
        detail: '/settings/webhooks/:webhookExternalId',
        update: '/settings/webhooks/:webhookExternalId/update',
        toggle: '/settings/webhooks/:webhookExternalId/toggle-status',
        event: '/settings/webhooks/:webhookExternalId/event/:eventId',
      },
      switchPsp: {
        switchToAdyen: {
          index: '/settings/switch-psp/switch-to-adyen',
          providerChangeToAdyen: '/settings/switch-psp/switch-to-adyen/provider-change-to-adyen',
          adyenFees: '/settings/switch-psp/switch-to-adyen/adyen-fees',
          payment: '/settings/switch-psp/switch-to-adyen/make-a-payment',
          confirm: '/settings/switch-psp/switch-to-adyen/confirm',
          adyenTransactionsSample: '/settings/switch-psp/switch-to-adyen/adyen-transactions-sample',
          apiChanges: '/settings/switch-psp/switch-to-adyen/api-changes',
        },
        switchToStripe: {
          index: '/settings/switch-psp/switch-to-stripe',
          bankDetails: '/settings/switch-psp/switch-to-stripe/bank-details',
          responsiblePerson: {
            index: '/settings/switch-psp/switch-to-stripe/responsible-person',
            homeAddress: '/settings/switch-psp/switch-to-stripe/responsible-person/home-address',
            contactDetails: '/settings/switch-psp/switch-to-stripe/responsible-person/contact-details',
            checkYourAnswers: '/settings/switch-psp/switch-to-stripe/responsible-person/check-your-answers',
          },
          vatNumber: '/settings/switch-psp/switch-to-stripe/vat-number',
          companyNumber: '/settings/switch-psp/switch-to-stripe/company-number',
          director: '/settings/switch-psp/switch-to-stripe/director',
          governmentEntityDocument: '/settings/switch-psp/switch-to-stripe/government-entity-document',
          organisationDetails: {
            index: '/settings/switch-psp/switch-to-stripe/organisation-details/index',
            update: '/settings/switch-psp/switch-to-stripe/organisation-details/update',
          },
        },
        switchToWorldpay: {
          index: '/settings/switch-psp/switch-to-worldpay',
          flexCredentials: '/settings/switch-psp/switch-to-worldpay/flex-credentials',
          oneOffCustomerInitiated:
            '/settings/switch-psp/switch-to-worldpay/one-off-customer-initiated/:credentialExternalId',
          recurringCustomerInitiated:
            '/settings/switch-psp/switch-to-worldpay/recurring-customer-initiated/:credentialExternalId',
          recurringMerchantInitiated:
            '/settings/switch-psp/switch-to-worldpay/recurring-merchant-initiated/:credentialExternalId',
        },
        makeTestPayment: {
          outbound: '/settings/switch-psp/make-a-payment',
          inbound: '/settings/switch-psp/make-a-payment/verify',
        },
      },
      adyenDetails: {
        index: '/settings/adyen-details/',
        confirmation: '/settings/adyen-details/confirmation',
        responsiblePerson: {
          index: '/settings/adyen-details/:credentialId/responsible-person/details',
          address: '/settings/adyen-details/:credentialId/responsible-person/address',
          contactDetails: '/settings/adyen-details/:credentialId/responsible-person/contact-details',
          checkYourAnswers: '/settings/adyen-details/:credentialId/responsible-person/check-your-answers',
        },
        serviceDirector: {
          details: '/settings/adyen-details/:credentialId/service-director/details',
          address: '/settings/adyen-details/:credentialId/service-director/address',
          checkYourAnswers: '/settings/adyen-details/:credentialId/service-director/check-your-answers',
        },
        financeOrgDetails: '/settings/adyen-details/:credentialId/finance-org-details',
        bankDetails: '/settings/adyen-details/:credentialId/bank-details',
        legalTerms: '/settings/adyen-details/:credentialId/legal-terms',
        organisationDetails: {
          index: '/settings/adyen-details/:credentialId/organisation-details/details',
          review: '/settings/adyen-details/:credentialId/organisation-details/review',
          hasCompanyRegistration:
            '/settings/adyen-details/:credentialId/organisation-details/has-company-registration-number',
          organisationRegistrationUpload:
            '/settings/adyen-details/:credentialId/organisation-details/organisation-registration/upload',
          companyRegistration: '/settings/adyen-details/:credentialId/organisation-details/company-registration-number',
          vatRegistrationNumber: '/settings/adyen-details/:credentialId/organisation-details/vat-number',
          reasonForTakingPayments:
            '/settings/adyen-details/:credentialId/organisation-details/reason-for-taking-payments',
          registeredForVat: '/settings/adyen-details/:credentialId/organisation-details/registered-for-vat',
          notRegisteredForVat: '/settings/adyen-details/:credentialId/organisation-details/not-registered-for-vat',
        },
        statementDescriptors: {
          user: '/settings/adyen-details/:credentialId/statement-descriptors/user',
          payout: '/settings/adyen-details/:credentialId/statement-descriptors/payout',
          checkYourAnswers: '/settings/adyen-details/:credentialId/statement-descriptors/check-your-answers',
        },
      },
    },
  },
  service: {
    root: `/service/:${keys.SERVICE_EXTERNAL_ID}`,
    editServiceName: {
      index: '/edit-name',
      update: '/edit-name',
    },
    organisationDetails: {
      index: '/organisation-details',
      edit: '/organisation-details/edit',
    },
    redirects: {
      stripeSetupLiveDashboardRedirect: '/dashboard/live',
    },
    requestPspTestAccount: '/request-stripe-test-account',
    requestToGoLive: {
      index: '/request-to-go-live',
      organisationName: '/request-to-go-live/organisation-name',
      organisationAddress: '/request-to-go-live/organisation-address',
      chooseHowToProcessPayments: '/request-to-go-live/choose-how-to-process-payments',
      chooseTakesPaymentsOverPhone: '/request-to-go-live/choose-takes-payments-over-phone',
      agreement: '/request-to-go-live/agreement',
    },
    teamMembers: {
      index: '/team-members',
      show: '/team-member/:externalUserId',
      delete: '/team-member/:externalUserId/delete',
      permissions: '/team-member/:externalUserId/permissions',
      invite: '/team-members/invite',
    },
  },
  services: {
    index: '/my-services',
    create: {
      index: '/services/create',
      selectOrgType: '/services/create/select-org-type',
      pause: '/services/create/pause',
    },
  },
  index: '/',
  allServiceTransactions: {
    index: '/all-service-transactions',
    indexStatusFilter: '/all-service-transactions/:statusFilter',
    indexStatusFilterWithoutSearch: '/all-service-transactions/nosearch/:statusFilter',
    download: '/all-service-transactions/download',
    downloadStatusFilter: '/all-service-transactions/download/:statusFilter',
    redirectDetail: '/redirect/transactions/:chargeId',
    simplifiedAccount: {
      // detail and refund paths require service ID
      // see paths.simplifiedAccount.allServiceTransactions
      index: '/transactions/:modeFilter',
      download: '/transactions/:modeFilter/download',
      timeout: '/transactions/:modeFilter/timeout',
      nosearch: '/transactions/:modeFilter/nosearch',
    },
  },
  user: {
    logIn: '/login',
    otpLogIn: '/otp-login',
    otpSendAgain: '/otp-send-again',
    logOut: '/logout',
    callback: '/callback',
    noAccess: '/noaccess',
    forgottenPassword: '/reset-password',
    passwordRequested: '/reset-password-requested',
    forgottenPasswordReset: '/reset-password/:id',
    profile: {
      index: '/my-profile',
      phoneNumber: '/my-profile/phone-number',
      twoFactorAuth: {
        index: '/my-profile/two-factor-auth',
        phoneNumber: '/my-profile/two-factor-auth/phone-number',
        configure: '/my-profile/two-factor-auth/configure',
        resend: '/my-profile/two-factor-auth/resend',
      },
    },
  },
  invite: {
    validateInvite: '/invites/:code',
    subscribeService: '/subscribe',
  },
  register: {
    email: '/register/email-address',
    checkEmail: '/register/check-email',
    password: '/register/password',
    securityCodes: '/register/get-security-codes',
    authenticatorApp: '/register/authenticator-app',
    phoneNumber: '/register/phone-number',
    smsCode: '/register/sms-code',
    resendCode: '/register/resend-code',
    success: '/register/success',
  },
  healthcheck: {
    path: '/healthcheck',
  },
  staticPaths: {
    naxsiError: '/request-denied',
  },
  feedback: '/feedback',
  generateRoute,
  formattedPathFor,
  stripeTermsAndConditions: '/policy/stripe-terms-and-conditions',
  policyPage: '/policy/:key',
  payouts: {
    list: '/payments-to-your-bank-account',
    listStatusFilter: '/payments-to-your-bank-account/:statusFilter',
  },
  privacy: '/privacy',
  demoPaymentFwd: {
    goToTransaction: '/make-a-demo-payment/:productExternalId/go-to-transactions',
  },
}

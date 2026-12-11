import enforceCredentialState from '@middleware/simplified-account/enforce-credential-state.middleware'
import { requirePspOnboarding } from '@middleware/simplified-account/require-psp-onboarding.middleware'

const multer = require('multer')
const { Router } = require('express')
const {
  simplifiedAccountStrategy,
  stripeAccountSetupStrategy,
  enforceEmailCollectionModeNotOff,
  enforceLiveAccountOnly,
  enforcePaymentProviderType,
  enforceMotoAccountOnly,
  defaultViewDecider,
  pspSwitchRedirect,
  canStartPspPaymentVerificationTask,
  experimentalFeature,
  worldpayAccountIsActive,
} = require('@middleware/simplified-account')
const restrictToSwitchingAccount = require('@middleware/restrict-to-switching-account')
const restrictToSandboxOrStripeTestAccount = require('@middleware/restrict-to-sandbox-or-stripe-test-account')
const userIsAuthorised = require('@middleware/user-is-authorised')
const permission = require('@middleware/permission')
const paths = require('./paths')
const serviceSettingsController = require('@controllers/simplified-account/settings')
const servicesController = require('@controllers/simplified-account/services')
const { STRIPE, WORLDPAY, ADYEN } = require('@models/constants/payment-providers')
const { CREATED, ENTERED } = require('@models/constants/credential-state')
const {
  GOV_ENTITY_DOC_FORM_FIELD_NAME,
} = require('@controllers/simplified-account/settings/stripe-details/government-entity-document/constants')
const formatServiceAndAccountPathsFor = require('@utils/simplified-account/format/format-service-and-account-paths-for')
const testWithYourUsersController = require('src/controllers/simplified-account/services/test-with-your-users')

import { Features } from '@root/config/features'

const upload = multer({ storage: multer.memoryStorage() })
const simplifiedAccount = new Router({ mergeParams: true })

simplifiedAccount.use(simplifiedAccountStrategy, userIsAuthorised)

// dashboard
simplifiedAccount.get(paths.simplifiedAccount.dashboard.index, servicesController.dashboard.get)

// switch between live and sandbox mode
simplifiedAccount.get(paths.simplifiedAccount.enterSandboxMode.index, servicesController.enterSandboxMode.get)
simplifiedAccount.get(paths.simplifiedAccount.exitSandboxMode.index, servicesController.exitSandboxMode.get)

simplifiedAccount.get(
  paths.simplifiedAccount.demoPayment.index,
  restrictToSandboxOrStripeTestAccount,
  servicesController.demoPayment.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.demoPayment.edit,
  restrictToSandboxOrStripeTestAccount,
  servicesController.demoPayment.edit.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.demoPayment.edit,
  restrictToSandboxOrStripeTestAccount,
  servicesController.demoPayment.edit.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.demoPayment.mockCard,
  restrictToSandboxOrStripeTestAccount,
  servicesController.demoPayment.mockCardNumber.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.demoPayment.mockCard,
  restrictToSandboxOrStripeTestAccount,
  servicesController.demoPayment.post
)

// payment links

// payment links index
simplifiedAccount.get(paths.simplifiedAccount.paymentLinks.index, servicesController.paymentLinks.get)
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.create,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.information.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.create,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.information.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.existingPaymentLink,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.existingPaymentLink.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.existingPaymentLink,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.existingPaymentLink.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.addWelshServiceName,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.addWelshServiceName.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.addWelshServiceName,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.addWelshServiceName.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.reference,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.reference.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.reference,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.reference.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.amount,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.amount.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.amount,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.amount.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.review,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.review.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.review,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.review.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.metadata.add,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.metadata.add.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.metadata.add,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.metadata.add.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.metadata.update,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.metadata.edit.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.metadata.update,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.create.metadata.edit.post
)

// payment links edit - index
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.edit.index,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.get
)

// payment links edit - details
simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.edit.information,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.information.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.edit.information,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.information.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.edit.reference,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.reference.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.edit.reference,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.reference.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.edit.amount,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.amount.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.edit.amount,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.amount.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.edit.metadata.update,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.metadata.edit.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.edit.metadata.update,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.metadata.edit.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.edit.metadata.add,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.metadata.add.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.edit.metadata.add,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.edit.metadata.add.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.paymentLinks.delete,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.remove.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.paymentLinks.delete,
  requirePspOnboarding,
  permission('tokens:create'),
  servicesController.paymentLinks.remove.post
)

// test with your users
simplifiedAccount.get(
  paths.simplifiedAccount.testWithYourUsers.index,
  permission('transactions:read'),
  restrictToSandboxOrStripeTestAccount,
  testWithYourUsersController.index.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.testWithYourUsers.links,
  permission('transactions:read'),
  restrictToSandboxOrStripeTestAccount,
  testWithYourUsersController.links.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.testWithYourUsers.create,
  permission('transactions:read'),
  restrictToSandboxOrStripeTestAccount,
  testWithYourUsersController.create.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.testWithYourUsers.create,
  permission('transactions:read'),
  restrictToSandboxOrStripeTestAccount,
  testWithYourUsersController.create.postValidation,
  testWithYourUsersController.create.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.testWithYourUsers.confirm,
  permission('transactions:read'),
  restrictToSandboxOrStripeTestAccount,
  testWithYourUsersController.confirm.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.testWithYourUsers.disable,
  permission('transactions:read'),
  restrictToSandboxOrStripeTestAccount,
  testWithYourUsersController.disable.post
)

// transactions
simplifiedAccount.get(
  paths.simplifiedAccount.transactions.index,
  experimentalFeature(Features.TRANSACTIONS),
  permission('transactions:read'),
  servicesController.transactions.list.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.transactions.downloadCsv,
  experimentalFeature(Features.TRANSACTIONS),
  permission('transactions-download:read'),
  servicesController.transactions.downloadCsv.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.transactions.detail,
  experimentalFeature(Features.TRANSACTIONS),
  permission('transactions-details:read'),
  servicesController.transactions.detail.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.transactions.refund,
  experimentalFeature(Features.TRANSACTIONS),
  permission('refunds:create'),
  servicesController.transactions.refund.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.transactions.refund,
  experimentalFeature(Features.TRANSACTIONS),
  permission('refunds:create'),
  servicesController.transactions.refund.post
)

// all service transactions
simplifiedAccount.get(
  paths.simplifiedAccount.allServiceTransactions.detail,
  experimentalFeature(Features.TRANSACTIONS),
  permission('transactions:read'),
  servicesController.allServiceTransactions.detail.get
)

simplifiedAccount.get(
  paths.simplifiedAccount.allServiceTransactions.refund,
  experimentalFeature(Features.TRANSACTIONS),
  permission('transactions:read'),
  servicesController.allServiceTransactions.refund.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.allServiceTransactions.refund,
  experimentalFeature(Features.TRANSACTIONS),
  permission('transactions:read'),
  servicesController.allServiceTransactions.refund.post
)

// agreements
simplifiedAccount.get(
  paths.simplifiedAccount.agreements.index,
  permission('agreements:read'),
  servicesController.agreements.get
)

simplifiedAccount.get(
  paths.simplifiedAccount.agreements.detail,
  permission('agreements:read'),
  servicesController.agreements.detail.get
)

simplifiedAccount.get(
  paths.simplifiedAccount.agreements.cancel,
  permission('agreements:update'),
  servicesController.agreements.cancel.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.agreements.cancel,
  permission('agreements:update'),
  servicesController.agreements.cancel.post
)

// settings index
simplifiedAccount.get(paths.simplifiedAccount.settings.index, defaultViewDecider)

// service name
simplifiedAccount.get(
  paths.simplifiedAccount.settings.serviceName.index,
  enforceLiveAccountOnly,
  permission('service-name:update'),
  serviceSettingsController.serviceName.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.serviceName.edit,
  enforceLiveAccountOnly,
  permission('service-name:update'),
  serviceSettingsController.serviceName.edit.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.serviceName.edit,
  enforceLiveAccountOnly,
  permission('service-name:update'),
  serviceSettingsController.serviceName.edit.post
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.serviceName.removeCy,
  enforceLiveAccountOnly,
  permission('service-name:update'),
  serviceSettingsController.serviceName.removeWelshServiceName.post
)

// team members
simplifiedAccount.get(
  paths.simplifiedAccount.settings.teamMembers.index,
  permission('transactions:read'),
  serviceSettingsController.teamMembers.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.teamMembers.delete,
  permission('users-service:delete'),
  serviceSettingsController.teamMembers.removeUser.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.teamMembers.delete,
  permission('users-service:delete'),
  serviceSettingsController.teamMembers.removeUser.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.teamMembers.permission,
  permission('users-service:create'),
  serviceSettingsController.teamMembers.changePermission.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.teamMembers.permission,
  permission('users-service:create'),
  serviceSettingsController.teamMembers.changePermission.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.teamMembers.invite,
  permission('users-service:create'),
  serviceSettingsController.teamMembers.invite.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.teamMembers.invite,
  permission('users-service:create'),
  serviceSettingsController.teamMembers.invite.post
)

// email notifications
simplifiedAccount.get(
  paths.simplifiedAccount.settings.emailNotifications.index,
  permission('transactions:read'),
  serviceSettingsController.emailNotifications.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.emailNotifications.emailCollectionMode,
  permission('email-notification-toggle:update'),
  serviceSettingsController.emailNotifications.emailCollectionMode.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.emailNotifications.emailCollectionMode,
  permission('email-notification-toggle:update'),
  serviceSettingsController.emailNotifications.emailCollectionMode.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.emailNotifications.refundEmailToggle,
  enforceEmailCollectionModeNotOff,
  permission('email-notification-toggle:update'),
  serviceSettingsController.emailNotifications.refundEmails.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.emailNotifications.refundEmailToggle,
  enforceEmailCollectionModeNotOff,
  permission('email-notification-toggle:update'),
  serviceSettingsController.emailNotifications.refundEmails.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.emailNotifications.paymentConfirmationEmailToggle,
  enforceEmailCollectionModeNotOff,
  permission('email-notification-toggle:update'),
  serviceSettingsController.emailNotifications.paymentConfirmationEmails.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.emailNotifications.paymentConfirmationEmailToggle,
  enforceEmailCollectionModeNotOff,
  permission('email-notification-toggle:update'),
  serviceSettingsController.emailNotifications.paymentConfirmationEmails.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.emailNotifications.templates,
  permission('email-notification-template:read'),
  serviceSettingsController.emailNotifications.templates.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.emailNotifications.customParagraph,
  permission('email-notification-paragraph:update'),
  serviceSettingsController.emailNotifications.customParagraph.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.emailNotifications.customParagraph,
  permission('email-notification-paragraph:update'),
  serviceSettingsController.emailNotifications.customParagraph.post
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.emailNotifications.removeCustomParagraph,
  permission('email-notification-paragraph:update'),
  serviceSettingsController.emailNotifications.customParagraph.remove.post
)

// organisation details
simplifiedAccount.get(
  paths.simplifiedAccount.settings.organisationDetails.index,
  enforceLiveAccountOnly,
  permission('merchant-details:read'),
  serviceSettingsController.organisationDetails.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.organisationDetails.edit,
  enforceLiveAccountOnly,
  permission('merchant-details:update'),
  serviceSettingsController.organisationDetails.edit.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.organisationDetails.edit,
  enforceLiveAccountOnly,
  permission('merchant-details:update'),
  serviceSettingsController.organisationDetails.edit.post
)

// card types
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardTypes.index,
  permission('transactions:read'),
  serviceSettingsController.cardTypes.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.cardTypes.index,
  permission('payment-types:update'),
  requirePspOnboarding,
  serviceSettingsController.cardTypes.post
)

// card payments
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardPayments.index,
  permission('payment-types:read'),
  serviceSettingsController.cardPayments.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardPayments.collectBillingAddress,
  permission('payment-types:update'),
  requirePspOnboarding,
  serviceSettingsController.cardPayments.collectBillingAddress.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.cardPayments.collectBillingAddress,
  permission('payment-types:update'),
  requirePspOnboarding,
  serviceSettingsController.cardPayments.collectBillingAddress.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardPayments.defaultBillingAddressCountry,
  permission('payment-types:update'),
  requirePspOnboarding,
  serviceSettingsController.cardPayments.defaultBillingAddressCountry.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.cardPayments.defaultBillingAddressCountry,
  permission('payment-types:update'),
  requirePspOnboarding,
  serviceSettingsController.cardPayments.defaultBillingAddressCountry.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardPayments.applePay,
  permission('payment-types:update'),
  requirePspOnboarding,
  serviceSettingsController.cardPayments.applePay.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.cardPayments.applePay,
  permission('payment-types:update'),
  requirePspOnboarding,
  serviceSettingsController.cardPayments.applePay.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardPayments.googlePay,
  permission('payment-types:update'),
  requirePspOnboarding,
  worldpayAccountIsActive,
  serviceSettingsController.cardPayments.googlePay.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.cardPayments.googlePay,
  permission('payment-types:update'),
  requirePspOnboarding,
  worldpayAccountIsActive,
  serviceSettingsController.cardPayments.googlePay.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardPayments.motoSecurity.hideCardNumber,
  requirePspOnboarding,
  enforceMotoAccountOnly,
  permission('payment-types:update'),
  serviceSettingsController.cardPayments.motoSecurity.hideCardNumber.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.cardPayments.motoSecurity.hideCardNumber,
  requirePspOnboarding,
  enforceMotoAccountOnly,
  permission('payment-types:update'),
  serviceSettingsController.cardPayments.motoSecurity.hideCardNumber.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardPayments.motoSecurity.hideCardSecurityCode,
  requirePspOnboarding,
  enforceMotoAccountOnly,
  permission('payment-types:update'),
  serviceSettingsController.cardPayments.motoSecurity.hideCardSecurityCode.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.cardPayments.motoSecurity.hideCardSecurityCode,
  requirePspOnboarding,
  enforceMotoAccountOnly,
  permission('payment-types:update'),
  serviceSettingsController.cardPayments.motoSecurity.hideCardSecurityCode.post
)

// worldpay details
simplifiedAccount.get(
  paths.simplifiedAccount.settings.worldpayDetails.index,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:read'),
  serviceSettingsController.worldpayDetails.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.worldpayDetails.oneOffCustomerInitiated,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.oneOffCustomerInitiatedCredentials.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.worldpayDetails.oneOffCustomerInitiated,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.oneOffCustomerInitiatedCredentials.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.worldpayDetails.flexCredentials,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.flexCredentials.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.worldpayDetails.flexCredentials,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.flexCredentials.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.worldpayDetails.recurringCustomerInitiated,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.recurringCustomerInitiatedCredentials.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.worldpayDetails.recurringCustomerInitiated,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.recurringCustomerInitiatedCredentials.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.worldpayDetails.recurringMerchantInitiated,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.recurringMerchantInitiatedCredentials.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.worldpayDetails.recurringMerchantInitiated,
  enforcePaymentProviderType(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.recurringMerchantInitiatedCredentials.post
)

// card types
simplifiedAccount.get(
  paths.simplifiedAccount.settings.cardTypes.index,
  permission('transactions:read'),
  serviceSettingsController.cardTypes.get
)

// api keys
simplifiedAccount.get(
  paths.simplifiedAccount.settings.apiKeys.index,
  permission('tokens-active:read'),
  serviceSettingsController.apiKeys.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.apiKeys.create.index,
  requirePspOnboarding,
  permission('tokens:create'),
  serviceSettingsController.apiKeys.create.createKey.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.apiKeys.create.index,
  requirePspOnboarding,
  permission('tokens:create'),
  serviceSettingsController.apiKeys.create.createKey.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.apiKeys.create.newKeyDetails,
  requirePspOnboarding,
  permission('tokens:create'),
  serviceSettingsController.apiKeys.create.newKeyDetails.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.apiKeys.edit.changeName,
  requirePspOnboarding,
  permission('tokens:update'),
  serviceSettingsController.apiKeys.edit.changeName.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.apiKeys.edit.changeName,
  requirePspOnboarding,
  permission('tokens:update'),
  serviceSettingsController.apiKeys.edit.changeName.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.apiKeys.revoke.index,
  requirePspOnboarding,
  permission('tokens:delete'),
  serviceSettingsController.apiKeys.revoke.revokeKey.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.apiKeys.revoke.index,
  requirePspOnboarding,
  permission('tokens:delete'),
  serviceSettingsController.apiKeys.revoke.revokeKey.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.apiKeys.revoke.revokedKeys,
  requirePspOnboarding,
  permission('tokens-revoked:read'),
  serviceSettingsController.apiKeys.revoke.revokedKeys.get
)

// webhooks
simplifiedAccount.get(
  paths.simplifiedAccount.settings.webhooks.index,
  permission('webhooks:read'),
  serviceSettingsController.webhooks.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.webhooks.create,
  requirePspOnboarding,
  permission('webhooks:update'),
  serviceSettingsController.webhooks.create.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.webhooks.create,
  requirePspOnboarding,
  permission('webhooks:update'),
  serviceSettingsController.webhooks.create.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.webhooks.detail,
  requirePspOnboarding,
  permission('webhooks:read'),
  serviceSettingsController.webhooks.detail.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.webhooks.event,
  requirePspOnboarding,
  permission('webhooks:read'),
  serviceSettingsController.webhooks.event.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.webhooks.update,
  requirePspOnboarding,
  permission('webhooks:update'),
  serviceSettingsController.webhooks.update.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.webhooks.update,
  requirePspOnboarding,
  permission('webhooks:update'),
  serviceSettingsController.webhooks.update.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.webhooks.toggle,
  requirePspOnboarding,
  permission('webhooks:update'),
  serviceSettingsController.webhooks.toggle.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.webhooks.toggle,
  requirePspOnboarding,
  requirePspOnboarding,
  permission('webhooks:update'),
  serviceSettingsController.webhooks.toggle.post
)

// switch psp
simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
  enforceLiveAccountOnly,
  restrictToSwitchingAccount(ADYEN),
  permission('stripe-account-details:update'),
  serviceSettingsController.switchPsp.switchToAdyen.index.get
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToAdyen.providerChangeToAdyen,
  experimentalFeature(Features.PROVIDER_CHANGE_TO_ADYEN_LINK),
  enforceLiveAccountOnly,
  enforcePaymentProviderType(STRIPE),
  permission('stripe-account-details:update'),
  serviceSettingsController.switchPsp.switchToAdyen.providerChangeToAdyenInfo.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToAdyen.adyenFees,
  experimentalFeature(Features.PROVIDER_CHANGE_TO_ADYEN_LINK),
  enforceLiveAccountOnly,
  enforcePaymentProviderType(STRIPE),
  permission('stripe-account-details:update'),
  serviceSettingsController.switchPsp.switchToAdyen.adyenFees.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToAdyen.adyenTransactionsSample,
  experimentalFeature(Features.PROVIDER_CHANGE_TO_ADYEN_LINK),
  enforceLiveAccountOnly,
  enforcePaymentProviderType(STRIPE),
  permission('stripe-account-details:update'),
  serviceSettingsController.switchPsp.switchToAdyen.adyenTransactionsSample.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToAdyen.apiChanges,
  experimentalFeature(Features.PROVIDER_CHANGE_TO_ADYEN_LINK),
  enforceLiveAccountOnly,
  enforcePaymentProviderType(STRIPE),
  permission('stripe-account-details:update'),
  serviceSettingsController.switchPsp.switchToAdyen.apiChanges.get
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.index,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.switchPsp.switchToWorldpay.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.index,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.switchPsp.switchToWorldpay.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.oneOffCustomerInitiated,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.oneOffCustomerInitiatedCredentials.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.oneOffCustomerInitiated,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.oneOffCustomerInitiatedCredentials.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.recurringCustomerInitiated,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.recurringCustomerInitiatedCredentials.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.recurringCustomerInitiated,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.recurringCustomerInitiatedCredentials.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.recurringMerchantInitiated,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.recurringMerchantInitiatedCredentials.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.recurringMerchantInitiated,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.recurringMerchantInitiatedCredentials.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.flexCredentials,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.flexCredentials.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.switchPsp.switchToWorldpay.flexCredentials,
  restrictToSwitchingAccount(WORLDPAY),
  permission('gateway-credentials:update'),
  serviceSettingsController.worldpayDetails.flexCredentials.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToStripe.index,
  restrictToSwitchingAccount(STRIPE),
  permission('gateway-credentials:update'),
  serviceSettingsController.switchPsp.switchToStripe.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.switchPsp.switchToStripe.index,
  restrictToSwitchingAccount(STRIPE),
  permission('gateway-credentials:update'),
  serviceSettingsController.switchPsp.switchToStripe.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.makeTestPayment.outbound,
  permission('gateway-credentials:update'),
  canStartPspPaymentVerificationTask,
  serviceSettingsController.switchPsp.makeTestPayment.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.switchPsp.makeTestPayment.outbound,
  permission('gateway-credentials:update'),
  canStartPspPaymentVerificationTask,
  serviceSettingsController.switchPsp.makeTestPayment.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.makeTestPayment.inbound,
  permission('gateway-credentials:update'),
  canStartPspPaymentVerificationTask,
  serviceSettingsController.switchPsp.makeTestPayment.getInbound,
  pspSwitchRedirect
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.switchPsp.switchToAdyen.confirm,
  permission('gateway-credentials:update'),
  restrictToSwitchingAccount(ADYEN),
  serviceSettingsController.switchPsp.switchToAdyen.confirm.get,
  pspSwitchRedirect
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.switchPsp.switchToAdyen.confirm,
  permission('gateway-credentials:update'),
  restrictToSwitchingAccount(ADYEN),
  serviceSettingsController.switchPsp.switchToAdyen.confirm.post,
  pspSwitchRedirect
)

// adyen details
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.index,
  permission('stripe-account-details:update'),
  enforcePaymentProviderType(ADYEN),
  serviceSettingsController.adyenDetails.get,
  pspSwitchRedirect
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.confirmation,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.confirmation.get,
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.financeOrgDetails,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.financeOrgDetails.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.financeOrgDetails,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.financeOrgDetails.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.bankDetails,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.bankDetails.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.bankDetails,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.bankDetails.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.index,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.responsiblePerson.index.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.index,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.responsiblePerson.index.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.address,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.responsiblePerson.address.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.address,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.responsiblePerson.address.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.contactDetails,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.responsiblePerson.contactDetails.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.contactDetails,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.responsiblePerson.contactDetails.post
)
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.checkYourAnswers,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.responsiblePerson.checkYourAnswers.get
)
simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.checkYourAnswers,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.responsiblePerson.checkYourAnswers.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.legalTerms,
  enforceLiveAccountOnly,
  restrictToSwitchingAccount(ADYEN),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.legalTerms.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.legalTerms,
  enforceLiveAccountOnly,
  restrictToSwitchingAccount(ADYEN),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.legalTerms.post
)

// organisation details
simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.index,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.index.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.index,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.index.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.review,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.review.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.review,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.review.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.hasCompanyRegistration,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.companyRegistration.has.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.hasCompanyRegistration,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.companyRegistration.has.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.companyRegistration,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.companyRegistration.number.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.companyRegistration,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.companyRegistration.number.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.organisationRegistrationUpload,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.companyRegistration.upload.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.organisationRegistrationUpload,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  [
    upload.single(GOV_ENTITY_DOC_FORM_FIELD_NAME),
    serviceSettingsController.adyenDetails.organisationDetails.companyRegistration.upload.post,
  ]
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.registeredForVat,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.vatRegistration.registeredForVat.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.registeredForVat,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.vatRegistration.registeredForVat.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.vatRegistrationNumber,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.vatRegistration.vatRegistrationNumber.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.vatRegistrationNumber,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.vatRegistration.vatRegistrationNumber.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.notRegisteredForVat,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.vatRegistration.notRegisteredForVat.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.notRegisteredForVat,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.vatRegistration.notRegisteredForVat.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.reasonForTakingPayments,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.reasonForTakingPayments.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.organisationDetails.reasonForTakingPayments,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.organisationDetails.reasonForTakingPayments.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.serviceDirector.details,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.serviceDirector.details.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.serviceDirector.details,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.serviceDirector.details.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.serviceDirector.address,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.serviceDirector.address.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.serviceDirector.address,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.serviceDirector.address.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.serviceDirector.checkYourAnswers,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.serviceDirector.checkYourAnswers.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.serviceDirector.checkYourAnswers,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.serviceDirector.checkYourAnswers.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.user,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.statementDescriptors.user.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.user,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.statementDescriptors.user.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.payout,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.statementDescriptors.payout.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.payout,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.statementDescriptors.payout.post
)

simplifiedAccount.get(
  paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.checkYourAnswers,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.statementDescriptors.checkYourAnswers.get
)

simplifiedAccount.post(
  paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.checkYourAnswers,
  enforceLiveAccountOnly,
  enforcePaymentProviderType(ADYEN),
  enforceCredentialState([CREATED, ENTERED]),
  permission('stripe-account-details:update'),
  serviceSettingsController.adyenDetails.statementDescriptors.checkYourAnswers.post
)

// stripe details
const stripeDetailsPath = paths.simplifiedAccount.settings.stripeDetails
const stripeDetailsRouter = new Router({ mergeParams: true }).use(
  enforceLiveAccountOnly,
  enforcePaymentProviderType(STRIPE),
  permission('stripe-account-details:update'),
  stripeAccountSetupStrategy
)
stripeDetailsRouter.get(
  stripeDetailsPath.index,
  (req, res, next) => {
    // only in the case of Stripe do we reuse the details routes when switching PSP, however we still want to return to the switching page
    if (req.account.isSwitchingToProvider(STRIPE)) {
      return res.redirect(
        formatServiceAndAccountPathsFor(
          paths.simplifiedAccount.settings.switchPsp.switchToStripe.index,
          req.service.externalId,
          req.account.type
        )
      )
    }
    next()
  },
  serviceSettingsController.stripeDetails.get
)
stripeDetailsRouter.get(stripeDetailsPath.accountDetails, serviceSettingsController.stripeDetails.getAccountDetails)

stripeDetailsRouter.get(stripeDetailsPath.bankDetails, serviceSettingsController.stripeDetails.bankDetails.get)
stripeDetailsRouter.post(stripeDetailsPath.bankDetails, serviceSettingsController.stripeDetails.bankDetails.post)

stripeDetailsRouter.get(stripeDetailsPath.companyNumber, serviceSettingsController.stripeDetails.companyNumber.get)
stripeDetailsRouter.post(stripeDetailsPath.companyNumber, serviceSettingsController.stripeDetails.companyNumber.post)

stripeDetailsRouter.get(
  stripeDetailsPath.organisationDetails.index,
  serviceSettingsController.stripeDetails.organisationDetails.get
)
stripeDetailsRouter.post(
  stripeDetailsPath.organisationDetails.index,
  serviceSettingsController.stripeDetails.organisationDetails.post
)
stripeDetailsRouter.get(
  stripeDetailsPath.organisationDetails.update,
  serviceSettingsController.stripeDetails.organisationDetails.update.get
)
stripeDetailsRouter.post(
  stripeDetailsPath.organisationDetails.update,
  serviceSettingsController.stripeDetails.organisationDetails.update.post
)

stripeDetailsRouter.get(
  stripeDetailsPath.responsiblePerson.index,
  serviceSettingsController.stripeDetails.responsiblePerson.get
)
stripeDetailsRouter.post(
  stripeDetailsPath.responsiblePerson.index,
  serviceSettingsController.stripeDetails.responsiblePerson.post
)
stripeDetailsRouter.get(
  stripeDetailsPath.responsiblePerson.homeAddress,
  serviceSettingsController.stripeDetails.responsiblePerson.homeAddress.get
)
stripeDetailsRouter.post(
  stripeDetailsPath.responsiblePerson.homeAddress,
  serviceSettingsController.stripeDetails.responsiblePerson.homeAddress.post
)
stripeDetailsRouter.get(
  stripeDetailsPath.responsiblePerson.contactDetails,
  serviceSettingsController.stripeDetails.responsiblePerson.contactDetails.get
)
stripeDetailsRouter.post(
  stripeDetailsPath.responsiblePerson.contactDetails,
  serviceSettingsController.stripeDetails.responsiblePerson.contactDetails.post
)
stripeDetailsRouter.get(
  stripeDetailsPath.responsiblePerson.checkYourAnswers,
  serviceSettingsController.stripeDetails.responsiblePerson.checkYourAnswers.get
)
stripeDetailsRouter.post(
  stripeDetailsPath.responsiblePerson.checkYourAnswers,
  serviceSettingsController.stripeDetails.responsiblePerson.checkYourAnswers.post
)

stripeDetailsRouter.get(stripeDetailsPath.vatNumber, serviceSettingsController.stripeDetails.vatNumber.get)
stripeDetailsRouter.post(stripeDetailsPath.vatNumber, serviceSettingsController.stripeDetails.vatNumber.post)

stripeDetailsRouter.get(stripeDetailsPath.director, serviceSettingsController.stripeDetails.director.get)
stripeDetailsRouter.post(stripeDetailsPath.director, serviceSettingsController.stripeDetails.director.post)

stripeDetailsRouter.get(
  stripeDetailsPath.governmentEntityDocument,
  serviceSettingsController.stripeDetails.governmentEntityDocument.get
)
stripeDetailsRouter.post(stripeDetailsPath.governmentEntityDocument, [
  upload.single(GOV_ENTITY_DOC_FORM_FIELD_NAME),
  ...serviceSettingsController.stripeDetails.governmentEntityDocument.post,
])

simplifiedAccount.use(stripeDetailsRouter)

module.exports = simplifiedAccount

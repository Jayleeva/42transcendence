// terms and condition page

import BackButton from '@/components/ui/BackButton';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('App.Terms.Page');
  return {
    title: t('metadataTitle'),
  };
}

export default function TermsPage() {
  const t = useTranslations('App.Terms.Page');
  return (
    <main className="w-full px-6 pt-10 pb-24 text-left text-sm leading-relaxed">
      <div className="w-full max-w-4xl">
        <BackButton />
        <h1 className="mb-2 text-3xl font-bold pt-8">
          {t('title')}
        </h1>

        <p className="mb-8">
          <strong>{t('lastUpdate')}</strong>
        </p>

        <p className="mb-4">
          {t('Introduction.paragraph1')}
        </p>

        <p className="mb-8">
          {t('Introduction.paragraph2')}
        </p>

        <p className="mb-8">
          {t('Introduction.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('ServicePurpose.title')}
        </h2>

        <p className="mb-4">
          {t('ServicePurpose.paragraph1')}
        </p>

        <p className="mb-4">
          {t('ServicePurpose.paragraph2')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('ServicePurpose.items.createProfile')}</li>
          <li>{t('ServicePurpose.items.presentPets')}</li>
          <li>{t('ServicePurpose.items.publishContent')}</li>
          <li>{t('ServicePurpose.items.viewPosts')}</li>
          <li>{t('ServicePurpose.items.userInteractions')}</li>
          <li>{t('ServicePurpose.items.privateMessages')}</li>
          <li>{t('ServicePurpose.items.followUsers')}</li>
        </ul>

        <p className="mb-8">
          {t('ServicePurpose.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('AccountCreation.title')}
        </h2>

        <p className="mb-4">
          {t('AccountCreation.paragraph1')}
        </p>

        <p className="mb-4">
          {t('AccountCreation.paragraph2')}
        </p>

        <p className="mb-4">
          {t('AccountCreation.paragraph3')}
        </p>

        <p className="mb-8">
          {t('AccountCreation.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('AcceptableUse.title')}
        </h2>

        <p className="mb-4">
          {t('AcceptableUse.paragraph1')}
        </p>

        <p className="mb-4">
          {t('AcceptableUse.paragraph2')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('AcceptableUse.items.illegalContent')}</li>
          <li>{t('AcceptableUse.items.harassment')}</li>
          <li>{t('AcceptableUse.items.identityTheft')}</li>
          <li>{t('AcceptableUse.items.falseInformation')}</li>
          <li>{t('AcceptableUse.items.spam')}</li>
          <li>{t('AcceptableUse.items.dataAbuse')}</li>
          <li>{t('AcceptableUse.items.securityBypass')}</li>
          <li>{t('AcceptableUse.items.maliciousSoftware')}</li>
          <li>{t('AcceptableUse.items.unauthorizedAccess')}</li>
          <li>{t('AcceptableUse.items.illegalUse')}</li>
        </ul>

        <p className="mb-8">
          {t('AcceptableUse.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('UserContent.title')}
        </h2>

        <p className="mb-4">
          {t('UserContent.paragraph1')}
        </p>

        <p className="mb-4">
          {t('UserContent.paragraph2')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('UserContent.items.posts')}</li>
          <li>{t('UserContent.items.comments')}</li>
          <li>{t('UserContent.items.photos')}</li>
          <li>{t('UserContent.items.petInformation')}</li>
          <li>{t('UserContent.items.messages')}</li>
        </ul>

        <p className="mb-4">
          {t('UserContent.paragraph3')}
        </p>

        <p className="mb-8">
          {t('UserContent.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('PublicContent.title')}
        </h2>

        <p className="mb-4">
          {t('PublicContent.paragraph1')}
        </p>

        <p className="mb-4">
          {t('PublicContent.paragraph2')}
        </p>

        <p className="mb-8">
          {t('PublicContent.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('IntellectualProperty.title')}
        </h2>

        <p className="mb-4">
          {t('IntellectualProperty.paragraph1')}
        </p>

        <p className="mb-4">
          {t('IntellectualProperty.paragraph2')}
        </p>

        <p className="mb-8">
          {t('IntellectualProperty.paragraph3')}
        </p>

        <p className="mb-8">
          {t('IntellectualProperty.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('Moderation.title')}
        </h2>

        <p className="mb-4">
          {t('Moderation.paragraph1')}
        </p>

        <p className="mb-4">
          {t('Moderation.paragraph2')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('Moderation.items.removeContent')}</li>
          <li>{t('Moderation.items.restrictFeatures')}</li>
          <li>{t('Moderation.items.suspendAccount')}</li>
          <li>{t('Moderation.items.deleteAccount')}</li>
        </ul>

        <p className="mb-8">
          {t('Moderation.paragraph3')}
        </p>

        <p className="mb-8">
          {t('Moderation.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('Reporting.title')}
        </h2>

        <p className="mb-4">
          {t('Reporting.paragraph1')}
        </p>

        <p className="mb-8">
          {t('Reporting.paragraph2')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('PrivateMessages.title')}
        </h2>

        <p className="mb-4">
          {t('PrivateMessages.paragraph1')}
        </p>

        <p className="mb-4">
          {t('PrivateMessages.paragraph2')}
        </p>

        <p className="mb-8">
          {t('PrivateMessages.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('ServiceAvailability.title')}
        </h2>

        <p className="mb-4">
          {t('ServiceAvailability.paragraph1')}
        </p>

        <p className="mb-4">
          {t('ServiceAvailability.paragraph2')}
        </p>

        <p className="mb-4">
          {t('ServiceAvailability.paragraph3')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('ServiceAvailability.items.maintenance')}</li>
          <li>{t('ServiceAvailability.items.technicalIssues')}</li>
          <li>{t('ServiceAvailability.items.infrastructureFailure')}</li>
          <li>{t('ServiceAvailability.items.update')}</li>
          <li>{t('ServiceAvailability.items.securityIssue')}</li>
          <li>{t('ServiceAvailability.items.externalCircumstances')}</li>
        </ul>

        <p className="mb-8">
          {t('ServiceAvailability.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('LiabilityLimitation.title')}
        </h2>

        <p className="mb-4">
          {t('LiabilityLimitation.paragraph1')}
        </p>

        <p className="mb-4">
          {t('LiabilityLimitation.paragraph2')}
        </p>

        <p className="mb-8">
          {t('LiabilityLimitation.paragraph3')}
        </p>

        <p className="mb-8">
          {t('LiabilityLimitation.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('AccountSecurity.title')}
        </h2>

        <p className="mb-4">
          {t('AccountSecurity.paragraph1')}
        </p>

        <p className="mb-4">
          {t('AccountSecurity.paragraph2')}
        </p>

        <p className="mb-8">
          {t('AccountSecurity.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('AccountDeletion.title')}
        </h2>

        <p className="mb-4">
          {t('AccountDeletion.paragraph1')}
        </p>

        <p className="mb-4">
          {t('AccountDeletion.paragraph2')}
        </p>

        <p className="mb-8">
          {t('AccountDeletion.paragraph3')}
        </p>

        <p className="mb-8">
          {t('AccountDeletion.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('FraudulentAccounts.title')}
        </h2>

        <p className="mb-4">
          {t('FraudulentAccounts.paragraph1')}
        </p>

        <p className="mb-8">
          {t('FraudulentAccounts.paragraph2')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('ServiceEvolution.title')}
        </h2>

        <p className="mb-4">
          {t('ServiceEvolution.paragraph1')}
        </p>

        <p className="mb-4">
          {t('ServiceEvolution.paragraph2')}
        </p>

        <p className="mb-8">
          {t('ServiceEvolution.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('ServiceTermination.title')}
        </h2>

        <p className="mb-4">
          {t('ServiceTermination.paragraph1')}
        </p>

        <p className="mb-4">
          {t('ServiceTermination.paragraph2')}
        </p>

        <p className="mb-8">
          {t('ServiceTermination.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('TermsChanges.title')}
        </h2>

        <p className="mb-4">
          {t('TermsChanges.paragraph1')}
        </p>

        <p className="mb-4">
          {t('TermsChanges.paragraph2')}
        </p>

        <p className="mb-8">
          {t('TermsChanges.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('ApplicableLaw.title')}
        </h2>

        <p className="mb-4">
          {t('ApplicableLaw.paragraph1')}
        </p>

        <p className="mb-8">
          {t('ApplicableLaw.paragraph2')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('Contact.title')}
        </h2>

        <p>
          {t('Contact.paragraph1')}
        </p>
      </div>
    </main>
  );
}
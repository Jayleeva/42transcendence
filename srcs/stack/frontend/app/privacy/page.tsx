// Privacy page

import BackButton from '@/components/ui/BackButton';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('App.Privacy.Page');
  return {
    title: t('title'),
  };
}

export default function PrivacyPolicyPage() {
  const t = useTranslations('App.Privacy.Page');

  return (
    <main className="w-full px-6 py-10 pb-18 text-left text-sm leading-relaxed">
      <div className="w-full max-w-4xl">
        <BackButton />
        <h1 className="mb-2 text-3xl font-bold pt-8">
          {t('title')}
        </h1>

        <p className="mb-8">
          <strong>{t('lastUpdate')}</strong>
        </p>

        <p className="mb-6">
          {t('Introduction.paragraph1')}
        </p>

        <p className="mb-8">
          {t('Introduction.paragraph2')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('DataController.title')}
        </h2>

        <p className="mb-4">
          {t('DataController.paragraph1')}
        </p>

        <p className="mb-4">
          {t('DataController.paragraph2')}
        </p>

        <p className="mb-8">
          {t('DataController.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('Eligibility.title')}
        </h2>

        <p className="mb-4">
          {t('Eligibility.paragraph1')}
        </p>

        <p className="mb-4">
          {t('Eligibility.paragraph2')}
        </p>

        <p className="mb-8">
          {t('Eligibility.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('PersonalData.title')}
        </h2>

        <p className="mb-4">
          {t('PersonalData.paragraph1')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('PersonalData.items.fullName')}</li>
          <li>{t('PersonalData.items.email')}</li>
          <li>{t('PersonalData.items.username')}</li>
          <li>{t('PersonalData.items.profilePicture')}</li>
          <li>{t('PersonalData.items.petInformation')}</li>
          <li>{t('PersonalData.items.userContent')}</li>
          <li>{t('PersonalData.items.postsAndComments')}</li>
          <li>{t('PersonalData.items.interactions')}</li>
          <li>{t('PersonalData.items.friendsAndFollowers')}</li>
          <li>{t('PersonalData.items.privateMessages')}</li>
          <li>{t('PersonalData.items.notifications')}</li>
        </ul>

        <p className="mb-8">
          {t('PersonalData.paragraph2')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('AccountCreation.title')}
        </h2>

        <p className="mb-4">
          {t('AccountCreation.paragraph1')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('AccountCreation.items.emailAndPassword')}</li>
          <li>{t('AccountCreation.items.authentication42')}</li>
        </ul>

        <p className="mb-4">
          {t('AccountCreation.paragraph2')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('DataUsage.title')}
        </h2>

        <p className="mb-4">
          {t('DataUsage.paragraph1')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('DataUsage.items.accountManagement')}</li>
          <li>{t('DataUsage.items.authentication')}</li>
          <li>{t('DataUsage.items.profileDisplay')}</li>
          <li>{t('DataUsage.items.contentPublishing')}</li>
          <li>{t('DataUsage.items.userInteractions')}</li>
          <li>{t('DataUsage.items.privateMessages')}</li>
          <li>{t('DataUsage.items.notifications')}</li>
          <li>{t('DataUsage.items.security')}</li>
          <li>{t('DataUsage.items.abusePrevention')}</li>
          <li>{t('DataUsage.items.maintenance')}</li>
        </ul>

        <p className="mb-8">
          {t('DataUsage.paragraph2')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('PublishedContent.title')}
        </h2>

        <p className="mb-4">
          {t('PublishedContent.paragraph1')}
        </p>

        <p className="mb-4">
          {t('PublishedContent.paragraph2')}
        </p>

        <p className="mb-4">
          {t('PublishedContent.paragraph3')}
        </p>

        <p className="mb-8">
          {t('PublishedContent.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('PetData.title')}
        </h2>

        <p className="mb-4">
          {t('PetData.paragraph1')}
        </p>

        <p className="mb-4">
          {t('PetData.paragraph2')}
        </p>

        <p className="mb-8">
          {t('PetData.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('DataRetention.title')}
        </h2>

        <p className="mb-4">
          {t('DataRetention.paragraph1')}
        </p>

        <p className="mb-4">
          {t('DataRetention.paragraph2')}
        </p>

        <p className="mb-8">
          {t('DataRetention.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('Hosting.title')}
        </h2>

        <p className="mb-4">
          {t('Hosting.paragraph1')}
        </p>

        <p className="mb-4">
          {t('Hosting.paragraph2')}
        </p>

        <p className="mb-8">
          {t('Hosting.paragraph3')}
        </p>

        <p className="mb-8">
          {t('Hosting.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('Security.title')}
        </h2>

        <p className="mb-4">
          {t('Security.paragraph1')}
        </p>

        <p className="mb-4">
          {t('Security.paragraph2')}
        </p>

        <p className="mb-8">
          {t('Security.paragraph3')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('DataSharing.title')}
        </h2>

        <p className="mb-4">
          {t('DataSharing.paragraph1')}
        </p>

        <p className="mb-4">
          {t('DataSharing.paragraph2')}
        </p>

        <p className="mb-4">
          {t('DataSharing.paragraph3')}
        </p>

        <p className="mb-8">
          {t('DataSharing.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('Cookies.title')}
        </h2>

        <p className="mb-4">
          {t('Cookies.paragraph1')}
        </p>

        <p className="mb-8">
          {t('Cookies.paragraph2')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('UserRights.title')}
        </h2>

        <p className="mb-4">
          {t('UserRights.paragraph1')}
        </p>

        <p className="mb-4">
          {t('UserRights.paragraph2')}
        </p>

        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>{t('UserRights.items.information')}</li>
          <li>{t('UserRights.items.access')}</li>
          <li>{t('UserRights.items.rectification')}</li>
          <li>{t('UserRights.items.deletion')}</li>
          <li>{t('UserRights.items.restrictionAndObjection')}</li>
        </ul>

        <p className="mb-4">
          {t('UserRights.paragraph3')}
        </p>

        <p className="mb-8">
          {t('UserRights.paragraph4')}
        </p>

        <h2 className="mb-3 mt-8 text-2xl font-bold">
          {t('PolicyChanges.title')}
        </h2>

        <p className="mb-4">
          {t('PolicyChanges.paragraph1')}
        </p>

        <p className="mb-8">
          {t('PolicyChanges.paragraph2')}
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

{/* 
  leading-relaxed : augment l'interline pour que ce soit plus facile a lire
*/}
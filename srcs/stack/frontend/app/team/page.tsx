// contact page
import {useTranslations} from 'next-intl';
import {getTranslations} from 'next-intl/server';
import BackButton from '@/components/ui/BackButton';
import Image from 'next/image';

export async function generateMetadata() {
  const t = await getTranslations('App.Team.Page');
  return {
    title: t('Equipe'),
  };
}

export default function Page() {
  const t = useTranslations('App.Team.Page');

  return (
    <main className="min-h-screen px-6 py-12 md:px-8 max-w-7xl mx-auto">
      <BackButton />

      <h1 className="font-display text-8xl font-bold text-brand text-center">
        {t('title')}
      </h1>

      <div className="flex justify-center">
        <h2>
          <Image
            src="/logo.webp"
            alt="Lauzanimo"
            width={130}
            height={130}
            priority
            className="h-auto w-[130px] md:w-[130px] mb-2"
          />
        </h2>
      </div>
      <br />

      <div className="text-center text-lg"> 
        <p> {t('Introduction')}</p>
        </div>

{/* Tableau de l'équipe */}
      <div className="mt-12 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand/20 bg-brand/10 text-sm uppercase tracking-wider text-brand">
              <th className="py-4 px-6 font-semibold">{t('members')}</th>
              <th className="py-4 px-6 font-semibold">{t('role')}</th>
              <th className="py-4 px-6 font-semibold">{t('description')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            <tr className="hover:bg-gray-50/80 transition-colors">
              <td className="py-4 px-6 whitespace-nowrap">
                <div className="font-bold text-gray-900">Cynthia</div>
                <div className="text-sm text-gray-500">@cyglardo</div>
              </td>
              <td className="py-4 px-6 whitespace-nowrap">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-brand/10 text-brand">
                  Product Owner
                </span>
              </td>
              <td className="py-4 px-6 text-sm text-gray-600">
                {t('cyglardo')}
              </td>
            </tr>

            <tr className="hover:bg-gray-50/80 transition-colors">
              <td className="py-4 px-6 whitespace-nowrap">
                <div className="font-bold text-gray-900">Lisa</div>
                <div className="text-sm text-gray-500">@llabatut</div>
              </td>
              <td className="py-4 px-6 whitespace-nowrap">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-brand/10 text-brand">
                  Tech Lead
                </span>
              </td>
              <td className="py-4 px-6 text-sm text-gray-600">
                Supervise les décisions techniques et conçoit l’architecture globale.
              </td>
            </tr>

            <tr className="hover:bg-gray-50/80 transition-colors">
              <td className="py-4 px-6 whitespace-nowrap">
                <div className="font-bold text-gray-900">Melody</div>
                <div className="text-sm text-gray-500">@mlaffita</div>
              </td>
              <td className="py-4 px-6 whitespace-nowrap">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-brand/10 text-brand">
                  Lead UI/UX
                </span>
              </td>
              <td className="py-4 px-6 text-sm text-gray-600">
                {t('mlaffita')}
              </td>
            </tr>

            <tr className="hover:bg-gray-50/80 transition-colors">
              <td className="py-4 px-6 whitespace-nowrap">
                <div className="font-bold text-gray-900">Marjorie</div>
                <div className="text-sm text-gray-500">@mrosset</div>
              </td>
              <td className="py-4 px-6 whitespace-nowrap">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-brand/10 text-brand">
                  Project Manager
                </span>
              </td>
              <td className="py-4 px-6 text-sm text-gray-600">
                {t('mrosset')}
              </td>
            </tr>

            <tr className="hover:bg-gray-50/80 transition-colors">
              <td className="py-4 px-6 whitespace-nowrap">
                <div className="font-bold text-gray-900">Mathieu</div>
                <div className="text-sm text-gray-500">@mtaramar</div>
              </td>
              <td className="py-4 px-6 whitespace-nowrap">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-brand/10 text-brand">
                  Dev Backend / Security Lead
                </span>
              </td>
              <td className="py-4 px-6 text-sm text-gray-600">
                Garantit la protection des données, gère les permissions et prévient les pannes.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}

{/* 
  <table> conteneur principal pour la debut et fin du tableau
  <thead> pour l'entête du tableau (= table head)
  <tbody> pour le corps du tableau (= table body)
  <tr> pour chaque ligne du tableau (= table row)
  <td> pour chaque cellule de la ligne (= table data)
  <th> pour chaque cellule d'entête de la ligne
  Le tableau est responsive grace a overflow-x-auto et max-w-7xl
  border-collapse pour que les bordures soient collées (fusionnee et pas double border)
  divide-y ajout de bordure horizontale entre les element enfant (les lignes <tr> du body)
  tracking-wider pour espacement entre les lettres pour les maj pour meilleure lisibilite 
  whitespace-nowrap pour que le texte ne se coupe pas et reste sur une seule ligne (pour nom et role)
*/}
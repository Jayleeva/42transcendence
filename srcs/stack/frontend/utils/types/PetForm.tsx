
import { petTypes } from "@/lib/petTypes";
import { FieldProps } from "./FieldProps";

  export const petFormFields = (
    t: (key: string) => string,
    tPetTypes: (key: string) => string
  ): FieldProps[] => [
    {
      id:"name",
      name:"name",
      type:"name",
      label:t('name'),
      disabled:false,
      as: 'input',
    },
    {
      id:"species",
      name:"species",
      label:t('species'),
      disabled:false,
      as: 'select',
      placeholder:t('speciesPlaceholder'),
      options:petTypes.map((pet) => ({
        ...pet,
        label:tPetTypes(pet.value),
      })),
    },
    {
      id:"race",
      name:"race",
      type:"text",
      label:t('race'),
      disabled:false,
      as: 'input',
    },
    {
      id:"birthDate",
      name:"birthDate",
      type:"date",
      label:t('birthDate'),
      disabled:false,
      as: 'input',
    },
    {
      id:"bio",
      name:"bio",
      type:"text",
      label:t('bio'),
      placeholder:t('bioPlaceholder'),
      disabled:false,
      as: 'textarea',
    },
  ];

  export const petCreateFormConf = (t: (key: string) => string) =>
  ({
    type:"submit",
    variant:"outline",
    name:t('save'),
    call:"POST",
    endpoint:"/api/pets",
    redirect:"/profile-student",
  } as const);


  export const petEditFormConf = (t: (key: string) => string) =>
  ({
    type:"submit",
    variant:"outline",
    name:t('saveChanges'),
    call:"PATCH",
  } as const);
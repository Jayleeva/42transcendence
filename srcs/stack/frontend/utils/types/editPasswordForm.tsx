  export const editPasswordFormFields = (t: (key: string) => string) => [
    {
      id:"currentPassword",
      name:"currentPassword",
      type:"password",
      label:t('currentPassword'),
      disabled:false,
      as:'input',
    },
    {
      id:"newPassword",
      name:"newPassword",
      type:"password",
      label:t('newPassword'),
      disabled:false,
      as:'input',
    },
    {
      id:"confPassword",
      name:"confPassword",
      type:"password",
      label:t('confPassword'),
      disabled:false,
      as:'input',
    }
  ];

export const editPasswordFormConf = (t: (key: string) => string) =>
  ({
    type:"submit",
    variant:"outline",
    name:t('saveChanges'),
    call:"PATCH",
    endpoint:"/api/auth/password",
  } as const);

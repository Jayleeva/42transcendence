  export const loginFormInputs = (t: (key: string) => string) => [
    {
      id:"email",
      name:"email",
      type:"email",
      label:t('email'),
      disabled:false,
      as:'input',
    },
    {
      id:"password",
      name:"password",
      type:"password",
      label:t('password'),
      disabled:false,
      as:'input',
    }
  ];
  export const loginFormConf = (t: (key: string) => string) =>
    ({
    type:"submit",
    variant:"outline",
    name:t('login'),
    call:"POST",
    endpoint:"/api/auth/login",
    redirect:"/feed"
  } as const);

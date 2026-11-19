# RN Template

Template Expo SDK 56 baseado na infraestrutura do `react-native-template`, com a arquitetura de navegação React Navigation utilizada no `meu-e-gov-app`.

## Recursos incluídos

- Login em `POST /api/auth/login`, sessão persistida e Bearer token no Axios.
- Fluxos autenticado e público separados por `AppStack` e `AuthStack`.
- Bottom tabs para Início, Usuários e Configurações.
- Telas de criação, detalhes e edição fora das tabs.
- CRUD de usuários integrado ao `nest-template`.
- `useAction`, `usePaginatedList` e `ListPaginated`.
- TanStack Query com cache persistente e estados offline.
- Tema claro/escuro, toasts, formulários, máscaras e componentes responsivos.
- Animação Lottie de inicialização enquanto as fontes são preparadas.
- Providers de autenticação, rede, upload, safe area, gestos, teclado e bottom sheets.
- Deep links e suporte opcional à abertura de rotas por notificações.

## Executando com o nest-template

No backend:

```bash
cd ../../backend/nest-template
pnpm install
cp .env.example .env
pnpm prisma:generate
pnpm prisma:migrate --name init
pnpm prisma:seed
pnpm dev
```

No aplicativo:

```bash
cp .env.example .env
bun install
bun run ios
# ou
bun run android
```

A API usa `http://localhost:3333/api` por padrão. O usuário administrador do seed é:

- E-mail: `admin@syslae.com`
- Senha: `password`

Defina `EXPO_PUBLIC_MODE` como `dev`, `demo` ou `prod`. O `getUrlConfig` seleciona respectivamente `EXPO_PUBLIC_API_DEV_BASE_URL`, `EXPO_PUBLIC_API_DEMO_BASE_URL` ou `EXPO_PUBLIC_API_PROD_BASE_URL`.

Push notifications ficam desativadas por padrão para que o template compile com um provisioning profile comum. Para ativá-las no iOS, configure um App ID explícito com a capability **Push Notifications** no Apple Developer, adicione novamente o plugin `expo-notifications` ao `app.json` e defina `EXPO_PUBLIC_ENABLE_PUSH_NOTIFICATIONS=true`. O prebuild criará o entitlement `aps-environment`; não o adicione manualmente antes de o profile aceitar a capability.

Use `http://localhost:3333/api` no iOS Simulator, `http://10.0.2.2:3333/api` no Android Emulator ou o IP da máquina em um dispositivo físico.

## Navegação

```text
NavigationContainer
├── AuthStack
│   └── Login
└── AppStack
    ├── AppTabs
    │   ├── Home
    │   ├── Users
    │   └── Settings
    ├── UserCreate
    ├── UserDetails
    └── UserUpdate
```

`AppTabs` é apenas a primeira tela do `AppStack`. Portanto, criação, detalhes e edição de usuários não exibem a barra inferior.

Os headers nativos permanecem desativados. As telas usam o mesmo padrão do meu-e-gov:

- `header={<MainHeader />}` nas telas principais.
- `title` em `Screen`, `ScrollableScreen` ou `FormScreen` para o header padrão.
- Um componente em `header` para substituir o header quando necessário.

## Organização

```text
src/
  routes/
    index.tsx
    auth-stack.tsx
    app-stack.tsx
    tab-stack.tsx
    linking.ts
    types.ts
  screens/
    auth/login/
    app/home/
    app/settings/
    app/users/{list,create,details,update}/
  components/
  domains/                    # Requests e contratos da API por domínio
  hooks/
  lib/
  providers/
  storage/
  theme/
  utils/
```

Arquivos que não representam entradas de tela seguem `kebab-case`. Os formulários de criação e atualização possuem seus próprios `fields` e tipos para poderem evoluir independentemente.

### Fronteira dos domínios

`src/domains/[dominio]` concentra somente as requests, os tipos do contrato da
API e helpers usados diretamente para montar, interpretar ou normalizar essas
requests e responses.

Transformações de mapa, formatação, estado de componente e outros auxiliares de
apresentação não pertencem ao domínio. Quando usados por uma única tela ou
componente, devem ficar em um `helpers.ts` próximo ao consumidor. Somente
auxiliares realmente compartilhados por múltiplos consumidores devem ser
movidos para `src/utils`.

## Persistência por usuário

Dados de negócio locais são isolados por `tenantId + userId`. Cada conta recebe uma instância MMKV própria, mantida no aparelho mesmo depois do logout. A sessão ativa continua no SecureStore e as preferências realmente globais do aparelho, como o tema, usam o `deviceStorage`.

Dentro de componentes autenticados, use `useUserStorage`:

```tsx
import { useUserStorage } from "@/hooks/use-user-storage";

const OFFLINE_RECORDS_KEY = "@offline:records:v1";

function Example() {
  const storage = useUserStorage();

  async function save(records: OfflineRecord[]) {
    await storage.setItem(OFFLINE_RECORDS_KEY, records);
  }

  async function load() {
    return storage.getItem<OfflineRecord[]>(OFFLINE_RECORDS_KEY);
  }
}
```

Para serviços fora do React, receba um `UserStorage` por parâmetro. Isso deixa o repositório testável e impede acesso acidental aos dados de outra conta. Versione as chaves dos dados (`:v1`, `:v2`) quando o formato persistido puder mudar.

O logout não chama `clearAll`: remove apenas token, sessão ativa e cache em memória. `storage.clearAll()` deve ser reservado para uma ação explícita de exclusão dos dados locais daquela conta. O cache persistido do TanStack Query usa a mesma instância do usuário, mas continua sendo cache com prazo de expiração; filas, rascunhos e registros offline duráveis devem ser salvos diretamente no `UserStorage`.

## Comandos

```bash
bun run start
bun run start:clear
bun run android
bun run ios
bun run web

bun run typecheck
bun run lint
bun run lint:fix
bun run format
bun run format:check
bun run dependencies:check
bun run doctor
bun run check
```

O projeto possui módulos nativos e deve ser executado em development build. O Expo Go não contém todas as dependências necessárias.

## Builds locais

O projeto gera os artefatos diretamente com Gradle e Xcode, sem EAS. Todo o
fluxo de release parte de um único comando:

```bash
bun run build
```

O wizard permite escolher:

- ambiente: produção, demonstração ou desenvolvimento;
- plataforma: somente Android, somente iOS ou as duas;
- artefato Android: AAB, APK ou ambos;
- versionamento: `major`, `minor`, `patch`, somente incremento do build Android
  ou nenhuma alteração de versão/build.

O comando formata e valida o projeto antes de gerar os artefatos. `major`, `minor`
e `patch` seguem versionamento semântico; "incrementar apenas o build Android"
preserva a versão pública e incrementa o `versionCode`; "não alterar" mantém
ambos intactos. `package.json`, `app.json`, `android/app/build.gradle` e o projeto
Xcode permanecem sincronizados. O número interno do build iOS é gerenciado pelo
Xcode, enquanto o `Info.plist` herda automaticamente a versão do projeto.

- Android: ao terminar, o Finder abre a pasta do APK ou revela o AAB gerado.
- iOS: o Archive é salvo no diretório padrão do Xcode e aberto diretamente no
  Organizer, pronto para **Distribute App**.

O wizard define `EXPO_PUBLIC_MODE` como `dev`, `demo` ou `prod`. As URLs
continuam vindo do `.env`. O build iOS usa a assinatura configurada no projeto
Xcode. O Android exige `android/app/release.keystore`; o comando interrompe antes
de alterar a versão quando essa chave não existe.

# rn-template

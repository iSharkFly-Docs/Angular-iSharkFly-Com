# Installation




Get started with Angular quickly with online starters or locally with your terminal.

## Play Online

If you just want to play around with Angular in your browser without setting up a project, you can use our online sandbox:

- [**Playground**](https://angular.dev/playground): The fastest way to play with an Angular app. No setup required.

## Set up a new project locally

If you're starting a new project, you'll most likely want to create a local project so that you can use tooling such as Git.

### Prerequisites

- **Node.js** - [v22.22.3 or newer](/en/reference/versions)
- **Text editor** - We recommend [Visual Studio Code](https://code.visualstudio.com/)
- **Terminal** - Required for running [Angular CLI](/en/tools/cli) commands
- **Development Tool** - To improve your development workflow, we recommend the [Angular Language Service](/en/tools/language-service)

### Instructions

The following guide will walk you through setting up a local Angular project.

#### Install Angular CLI

Open a terminal (if you're using [Visual Studio Code](https://code.visualstudio.com/), you can open an [integrated terminal](https://code.visualstudio.com/docs/editor/integrated-terminal)) and run the following command:

::: code-group

```shell [npm]
npm install -g @angular/cli
```

```shell [pnpm]
pnpm install -g @angular/cli
```

```shell [yarn]
yarn global add @angular/cli
```

```shell [bun]
bun install -g @angular/cli
```

:::

If you are having issues running this command in Windows or Unix, check out the [CLI docs](/en/tools/cli/setup-local#install-the-angular-cli) for more info.

#### Create a new project

In your terminal, run the CLI command [`ng new`](https://angular.dev/cli/new) with the desired project name. In the following examples, we'll be using the example project name of `my-first-angular-app`.

```shell
ng new <project-name>
```

If you prefer not to install the Angular CLI globally, you can skip the previous step and create the project with your package manager instead. This runs `ng new` for you and supports all of its options:

::: code-group

```shell [npm]
npm init @angular@latest <project-name>
```

```shell [pnpm]
pnpm create @angular <project-name>
```

```shell [yarn]
yarn create @angular <project-name>
```

```shell [bun]
bun create @angular <project-name>
```

:::

The Angular CLI is installed as a local dependency of the new project, so you can still run its commands from the project directory through your package manager, for example `npx ng generate component`.

You will be presented with some configuration options for your project. Use the arrow and enter keys to navigate and select which options you desire.

If you don't have any preferences, just hit the enter key to take the default options and continue with the setup.

After you select the configuration options and the CLI runs through the setup, you should see the following message:

```text
✔ Packages installed successfully.
    Successfully initialized git.
```

At this point, you're now ready to run your project locally!

#### Running your new project locally

In your terminal, switch to your new Angular project.

```shell
cd my-first-angular-app
```

All of your dependencies should be installed at this point (which you can verify by checking for the existence of a `node_modules` folder in your project), so you can start your project by running the command:

```shell
npm start
```

If everything is successful, you should see a similar confirmation message in your terminal:

```text
Watch mode enabled. Watching for file changes...
NOTE: Raw file sizes do not reflect development server per-request transformations.
  ➜  Local:   http://localhost:4200/
  ➜  press h + enter to show help
```

And now you can visit the path in `Local` (e.g., `http://localhost:4200`) to see your application. Happy coding! 🎉

### Using AI for Development

To get started with building in your preferred AI powered IDE, [check out Angular prompt rules and best practices](/en/ai/develop-with-ai).

## Next steps

Now that you've created your Angular project, you can learn more about Angular in our [Essentials guide](/en/essentials) or choose a topic in our in-depth guides!

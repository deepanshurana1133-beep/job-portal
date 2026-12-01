<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Environment configuration

Set `MONGODB_URI`, a unique `JWT_SECRET` of at least 32 characters, and `CLIENT_URL` (the frontend origin) in the backend environment. Resume uploads also require `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`; these values belong only in the hosting provider's environment settings or a local, untracked `.env` file. Set both `EMAIL_USER` and `EMAIL_PASSWORD` to enable Gmail status notifications; the service verifies the SMTP transport at startup. Recruiter accounts must be provisioned through a trusted administrative process; public registration only permits `job_seeker`.

Never commit `.env`, uploaded resumes, or production credentials.

## Recruiter dashboard API

All recruiter endpoints require a recruiter JWT.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/jobs` | Create a job with title, company, location, salary, description, requirements, job type, and skills. |
| `GET` | `/jobs/recruiter` | List jobs posted by the authenticated recruiter. |
| `PATCH` | `/jobs/:id` | Update a job owned by the authenticated recruiter. |
| `GET` | `/applications/recruiter` | List applicants for the authenticated recruiter's jobs, including applicant details and status. |
| `GET` | `/applications/:id/resume` | View the PDF resume for an application on the recruiter's own job. |
| `PATCH` | `/applications/:id/status` | Set status to `Shortlisted` or `Rejected`; new applications start as `Pending`. |

Job requirements are stored on the job document. Application status values are `Pending`, `Shortlisted`, and `Rejected`.

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

### Deploy to Vercel

The Vercel function entry is `api/index.ts`; it initializes the Nest application once per function instance and forwards all request paths and HTTP methods to its Express adapter. CORS is configured in the shared Nest bootstrap, so preflight `OPTIONS` requests are handled there as well. The normal `npm run start` and `npm run start:dev` commands continue to run the local HTTP server.

1. Push the repository to GitHub.
2. In Vercel, import the GitHub repository and set **Root Directory** to `backend`.
3. Leave the framework preset as **Other**. Vercel uses the included `vercel.json` and `backend/package.json`.
4. Add these environment variables in the Vercel project settings:
   - `MONGODB_URI`: a production MongoDB connection string reachable from Vercel.
   - `JWT_SECRET`: a unique secret of at least 32 characters.
   - `CLIENT_URL`: the deployed frontend's origin, without a trailing path.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`: Cloudinary credentials for private resume storage. Keep these out of source control.
   - `EMAIL_USER` and `EMAIL_PASSWORD`, together, if email notifications are enabled.
5. Deploy. Pushes to the connected GitHub branch will trigger subsequent deployments.

Never commit `.env`, uploaded resumes, or production credentials. For local development and production deployment guidance, see the [NestJS deployment documentation](https://docs.nestjs.com/deployment).

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).

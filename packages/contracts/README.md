# Shared API contracts

This workspace contains plain TypeScript types and constants shared by the web
and API applications. It must not import NestJS, Next.js, TypeORM entities, or
runtime infrastructure SDKs.

Changes to roles, statuses, or response shapes affect multiple owners and
require lead and affected-owner review. These types describe the agreed wire
contract; validation and authorization remain API responsibilities.

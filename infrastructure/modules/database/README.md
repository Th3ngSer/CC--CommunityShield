# Database module contract

Owner: SOPHAT Odom. Planned resources are a private, encrypted, single-AZ RDS
PostgreSQL instance, DB subnet group, parameter group, and managed master
credentials. Planned outputs: `endpoint`, `port`, `db_name`, and `secret_arn`.
Never output secret values or use master credentials for routine application
traffic. RDS, backups, storage, and public IPv4 can incur cost. This scaffold
creates no resources.

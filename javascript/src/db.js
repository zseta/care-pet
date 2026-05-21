const cassandra = require('cassandra-driver');

const KEYSPACE = 'carepet';

async function getClient(config, keyspace) {
    const options = {
        contactPoints: config.hosts,
        authProvider: new cassandra.auth.PlainTextAuthProvider(
            config.username || '',
            config.password || ''
        ),
        keyspace,
    };

    if (config.datacenter) {
        options.localDataCenter = config.datacenter;
    } else {
        // Fall back to round-robin when no data center is specified so that the
        // driver does not require localDataCenter.
        options.policies = {
            loadBalancing: new cassandra.policies.loadBalancing.RoundRobinPolicy(),
        };
    }

    const client = new cassandra.Client(options);

    await client.connect();

    return client;
}

async function getClientWithKeyspace(config) {
    return getClient(config, KEYSPACE);
}

function insertQuery(table) {
    const tableName = table.tableName;
    const values = table.columns.map(() => '?').join(', ');
    return `INSERT INTO ${tableName} (${fields(table)}) VALUES (${values})`;
}

function fields(table) {
    return table.columns.join(', ');
}

module.exports = {
    getClient,
    getClientWithKeyspace,
    insertQuery,
    fields,
};

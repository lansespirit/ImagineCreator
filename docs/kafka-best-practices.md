# Apache Kafka Best Practices Guide 2025

This document outlines the latest best practices for Apache Kafka development, deployment, and operations based on 2025 industry standards and official recommendations.

## Table of Contents

1. [Architecture & Deployment](#architecture--deployment)
2. [Producer Best Practices](#producer-best-practices)
3. [Consumer Best Practices](#consumer-best-practices)
4. [KRaft Mode (No Zookeeper)](#kraft-mode-no-zookeeper)
5. [Security Best Practices](#security-best-practices)
6. [Performance Optimization](#performance-optimization)
7. [Monitoring & Observability](#monitoring--observability)
8. [Code Quality & Development](#code-quality--development)
9. [Topic Management](#topic-management)
10. [Troubleshooting](#troubleshooting)

## Architecture & Deployment

### Hardware Requirements

#### Recommended Specifications
- **Memory**: Minimum 6 GB RAM for heap space, 32 GB+ for heavy production loads
- **CPU**: 24+ cores preferred over faster clock speeds (concurrency > speed)
- **Storage**: Multiple drives in RAID setup, XFS filesystem recommended
- **Network**: High bandwidth network, single data center preferred

#### Storage Considerations
- **SSDs**: Not required due to Kafka's sequential I/O patterns
- **NAS**: Should NOT be used (performance issues)
- **Filesystem**: XFS is recommended over ext4

### Infrastructure Architecture

#### Broker Deployment
```yaml
# Best Practice: Dedicated servers for Kafka brokers
# Use zero-copy optimization by avoiding shared resources
Resources:
  - Dedicated servers (physical or virtual)
  - No other applications on same machine
  - Isolated page cache for optimal performance
```

#### KRaft Configuration (2025 Standard)
```yaml
# docker-compose.yml example
kafka:
  image: confluentinc/cp-kafka:7.8.0
  environment:
    KAFKA_NODE_ID: 1
    KAFKA_PROCESS_ROLES: 'broker,controller'
    KAFKA_CONTROLLER_QUORUM_VOTERS: '1@kafka:29093'
    KAFKA_CONTROLLER_LISTENER_NAMES: 'CONTROLLER'
    KAFKA_LISTENERS: 'PLAINTEXT://kafka:29092,CONTROLLER://kafka:29093'
    KAFKA_INTER_BROKER_LISTENER_NAME: 'PLAINTEXT'
    KAFKA_LOG_DIRS: '/tmp/kraft-combined-logs'
    CLUSTER_ID: 'MkU3OEVBNTcwNTJENDM2Qk'
```

## Producer Best Practices

### Idempotent Producers (Default in Kafka 3.0+)

#### Configuration
```javascript
// JavaScript/Node.js Producer
const producer = kafka.producer({
  // These are default values in Kafka 3.0+
  idempotent: true,
  maxInFlightRequests: 5,
  acks: 'all',
  retries: MAX_SAFE_INTEGER,
  enableIdempotence: true
});
```

```python
# Python Producer
from kafka import KafkaProducer
import json

producer = KafkaProducer(
    bootstrap_servers=['localhost:9102'],
    # Idempotent settings (default in newer versions)
    enable_idempotence=True,
    acks='all',
    retries=2147483647,  # MAX_INT
    max_in_flight_requests_per_connection=5,
    # Serialization
    value_serializer=lambda v: json.dumps(v).encode('utf-8'),
    key_serializer=lambda k: k.encode('utf-8') if k else None
)
```

#### Exactly-Once Semantics
```javascript
// Transactional Producer for exactly-once semantics
const producer = kafka.producer({
  transactionId: 'my-transactional-producer',
  maxInFlightRequests: 1,
  idempotent: true
});

await producer.initTransactions();

try {
  await producer.beginTransaction();
  await producer.send({
    topic: 'user-events',
    messages: [{
      key: userId,
      value: JSON.stringify(userData)
    }]
  });
  await producer.commitTransaction();
} catch (error) {
  await producer.abortTransaction();
  throw error;
}
```

### Performance Configuration

#### Batching & Compression
```javascript
const producer = kafka.producer({
  // Batching for throughput
  batchSize: 16384,        // 16KB batches
  lingerMs: 5,             // Wait 5ms to fill batch
  
  // Compression (LZ4 recommended for performance)
  compression: COMPRESSION_TYPES.LZ4,
  
  // Buffer settings
  bufferMemory: 33554432,  // 32MB buffer
});
```

## Consumer Best Practices

### Idempotent Consumer Pattern

#### Database-Based Deduplication
```javascript
// Idempotent consumer with database tracking
class IdempotentConsumer {
  async processMessage(message) {
    const messageId = message.headers.messageId || message.key;
    
    // Check if already processed
    const processed = await this.db.query(
      'SELECT id FROM processed_messages WHERE message_id = ?',
      [messageId]
    );
    
    if (processed.length > 0) {
      console.log(`Message ${messageId} already processed, skipping`);
      return;
    }
    
    // Process message within transaction
    const transaction = await this.db.beginTransaction();
    try {
      // Business logic
      await this.processBusinessLogic(message);
      
      // Mark as processed
      await this.db.query(
        'INSERT INTO processed_messages (message_id, processed_at) VALUES (?, ?)',
        [messageId, new Date()],
        { transaction }
      );
      
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}
```

#### At-Least-Once Processing
```javascript
const consumer = kafka.consumer({
  groupId: 'user-service-group',
  // Disable auto-commit for manual offset management
  enableAutoCommit: false,
  // Heartbeat settings
  sessionTimeout: 30000,
  heartbeatInterval: 3000
});

await consumer.subscribe({ topic: 'user-events' });

await consumer.run({
  eachMessage: async ({ topic, partition, message }) => {
    try {
      await processMessage(message);
      
      // Commit offset only after successful processing
      await consumer.commitOffsets([{
        topic,
        partition,
        offset: (parseInt(message.offset) + 1).toString()
      }]);
    } catch (error) {
      console.error('Processing failed:', error);
      // Handle error (retry, dead letter queue, etc.)
    }
  }
});
```

### Consumer Group Management
```javascript
// Proper consumer group configuration
const consumer = kafka.consumer({
  groupId: 'image-generation-service',
  // Rebalancing strategy
  partitionAssigners: [PartitionAssigners.roundRobin],
  // Fetch settings
  minBytes: 1,
  maxBytes: 1048576,        // 1MB
  maxWaitTimeInMs: 5000,
  // Retry settings
  retry: {
    initialRetryTime: 100,
    retries: 8
  }
});
```

## KRaft Mode (No Zookeeper)

### Benefits of KRaft
- **Simplified Architecture**: One less component to manage
- **Faster Startup**: No Zookeeper dependency delays
- **Better Performance**: Reduced network hops
- **Future-Proof**: Zookeeper will be deprecated

### KRaft Cluster Configuration
```yaml
# Multi-node KRaft setup
kafka-1:
  environment:
    KAFKA_NODE_ID: 1
    KAFKA_CONTROLLER_QUORUM_VOTERS: '1@kafka-1:29093,2@kafka-2:29093,3@kafka-3:29093'
    
kafka-2:
  environment:
    KAFKA_NODE_ID: 2
    KAFKA_CONTROLLER_QUORUM_VOTERS: '1@kafka-1:29093,2@kafka-2:29093,3@kafka-3:29093'
    
kafka-3:
  environment:
    KAFKA_NODE_ID: 3
    KAFKA_CONTROLLER_QUORUM_VOTERS: '1@kafka-1:29093,2@kafka-2:29093,3@kafka-3:29093'
```

### Production KRaft Settings
```yaml
# Production-ready KRaft configuration
KAFKA_LOG_RETENTION_HOURS: 168           # 7 days
KAFKA_LOG_RETENTION_BYTES: 1073741824    # 1GB per partition
KAFKA_LOG_SEGMENT_BYTES: 1073741824      # 1GB segments
KAFKA_NUM_PARTITIONS: 3                  # Default partitions
KAFKA_DEFAULT_REPLICATION_FACTOR: 3      # Replication factor
KAFKA_MIN_INSYNC_REPLICAS: 2             # Minimum in-sync replicas
```

## Security Best Practices

### Authentication Methods (2025 Recommended)
1. **mTLS** (Mutual TLS) - Most secure
2. **SASL SCRAM** - Username/password with hashing
3. **SASL GSSAPI** - Kerberos integration

#### mTLS Configuration
```yaml
# SSL/TLS Configuration
KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: 'SSL:SSL,SASL_SSL:SASL_SSL'
KAFKA_ADVERTISED_LISTENERS: 'SSL://kafka:9093'
KAFKA_SSL_KEYSTORE_LOCATION: '/etc/kafka/secrets/kafka.keystore.jks'
KAFKA_SSL_KEYSTORE_PASSWORD: 'keystore-password'
KAFKA_SSL_KEY_PASSWORD: 'key-password'
KAFKA_SSL_TRUSTSTORE_LOCATION: '/etc/kafka/secrets/kafka.truststore.jks'
KAFKA_SSL_TRUSTSTORE_PASSWORD: 'truststore-password'
KAFKA_SSL_CLIENT_AUTH: 'required'
```

#### SASL SCRAM Configuration
```yaml
KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: 'SASL_SSL:SASL_SSL'
KAFKA_ADVERTISED_LISTENERS: 'SASL_SSL://kafka:9093'
KAFKA_SASL_MECHANISM_INTER_BROKER_PROTOCOL: 'SCRAM-SHA-512'
KAFKA_SASL_ENABLED_MECHANISMS: 'SCRAM-SHA-512'
```

### ACL (Access Control Lists)
```bash
# Create ACLs for topic access
kafka-acls --bootstrap-server localhost:9093 \
  --add \
  --allow-principal User:image-service \
  --operation Read \
  --operation Write \
  --topic user-events

# Create ACLs for consumer groups
kafka-acls --bootstrap-server localhost:9093 \
  --add \
  --allow-principal User:image-service \
  --operation Read \
  --group image-generation-group
```

## Performance Optimization

### JVM Tuning (Production)
```bash
# Recommended JVM settings for Kafka 2025
export KAFKA_HEAP_OPTS="-Xms6g -Xmx6g"
export KAFKA_JVM_PERFORMANCE_OPTS="-XX:MetaspaceSize=96m \
  -XX:+UseG1GC \
  -XX:MaxGCPauseMillis=20 \
  -XX:InitiatingHeapOccupancyPercent=35 \
  -XX:G1HeapRegionSize=16M \
  -XX:MinMetaspaceFreeRatio=50 \
  -XX:MaxMetaspaceFreeRatio=80"
```

### Partition Strategy
```javascript
// Custom partitioning for optimal distribution
const producer = kafka.producer({
  partitioner: ({ topic, partitionMetadata, message }) => {
    // Use user ID for consistent routing
    if (message.key) {
      return murmurhash.v3(message.key) % partitionMetadata.length;
    }
    // Round-robin for messages without keys
    return Math.floor(Math.random() * partitionMetadata.length);
  }
});
```

### Topic Configuration
```bash
# Create topic with optimal settings
kafka-topics --bootstrap-server localhost:9102 \
  --create \
  --topic user-events \
  --partitions 12 \
  --replication-factor 3 \
  --config retention.ms=604800000 \
  --config segment.ms=86400000 \
  --config compression.type=lz4 \
  --config min.insync.replicas=2
```

## Monitoring & Observability

### Key Metrics to Monitor

#### Producer Metrics
- `kafka.producer.record-send-rate`
- `kafka.producer.batch-size-avg`
- `kafka.producer.record-error-rate`
- `kafka.producer.buffer-available-bytes`

#### Consumer Metrics
- `kafka.consumer.lag`
- `kafka.consumer.fetch-rate`
- `kafka.consumer.records-consumed-rate`
- `kafka.consumer.commit-rate`

#### Broker Metrics
- `kafka.server.replica-manager.under-replicated-partitions`
- `kafka.server.broker-topic-metrics.bytes-in-per-sec`
- `kafka.server.broker-topic-metrics.bytes-out-per-sec`
- `kafka.server.replica-manager.leader-count`

### Monitoring Implementation
```javascript
// Application-level monitoring
const prometheus = require('prom-client');

const producerLatency = new prometheus.Histogram({
  name: 'kafka_producer_duration_seconds',
  help: 'Duration of Kafka producer operations',
  labelNames: ['topic', 'partition']
});

const consumerLag = new prometheus.Gauge({
  name: 'kafka_consumer_lag',
  help: 'Current consumer lag',
  labelNames: ['topic', 'partition', 'group']
});

// Instrument producer
const startTime = Date.now();
await producer.send(message);
producerLatency.observe({ topic, partition }, (Date.now() - startTime) / 1000);
```

## Code Quality & Development

### Error Handling Patterns

#### Circuit Breaker Pattern
```javascript
class KafkaCircuitBreaker {
  constructor(threshold = 5, timeout = 60000) {
    this.failureCount = 0;
    this.threshold = threshold;
    this.timeout = timeout;
    this.state = 'CLOSED';
    this.nextAttempt = Date.now();
  }

  async execute(operation) {
    if (this.state === 'OPEN') {
      if (Date.now() < this.nextAttempt) {
        throw new Error('Circuit breaker is OPEN');
      }
      this.state = 'HALF_OPEN';
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  onSuccess() {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  onFailure() {
    this.failureCount++;
    if (this.failureCount >= this.threshold) {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.timeout;
    }
  }
}
```

#### Retry Strategy
```javascript
// Exponential backoff retry
async function sendWithRetry(producer, message, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await producer.send(message);
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      
      const backoffTime = Math.pow(2, attempt) * 1000; // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, backoffTime));
    }
  }
}
```

### Schema Management
```javascript
// Schema Registry integration (if using Confluent)
const { SchemaRegistry } = require('@kafkajs/confluent-schema-registry');

const registry = new SchemaRegistry({
  host: 'http://localhost:8081'
});

const producer = kafka.producer({
  // Schema serialization
  valueSerializer: async (topic, message) => {
    const schemaId = await registry.getLatestSchemaId(topic + '-value');
    return registry.encode(schemaId, message);
  }
});
```

## Topic Management

### Naming Conventions
```bash
# Recommended topic naming pattern
<domain>.<entity>.<event-type>

# Examples:
user.profile.updated
image.generation.requested
payment.transaction.completed
notification.email.sent
```

### Topic Creation Strategy
```yaml
# Infrastructure as Code - Topic definitions
topics:
  user-events:
    partitions: 12
    replication: 3
    config:
      retention.ms: 604800000      # 7 days
      compression.type: lz4
      min.insync.replicas: 2
      
  image-generation-tasks:
    partitions: 6
    replication: 3
    config:
      retention.ms: 86400000       # 1 day
      compression.type: snappy
      min.insync.replicas: 2
```

### Dead Letter Queue Pattern
```javascript
// Dead Letter Queue implementation
class DeadLetterQueueHandler {
  constructor(kafka, originalTopic) {
    this.producer = kafka.producer();
    this.dlqTopic = `${originalTopic}.dlq`;
  }

  async handleFailedMessage(message, error) {
    const dlqMessage = {
      key: message.key,
      value: message.value,
      headers: {
        ...message.headers,
        'original-topic': originalTopic,
        'error-message': error.message,
        'failed-at': new Date().toISOString(),
        'retry-count': (message.headers['retry-count'] || 0) + 1
      }
    };

    await this.producer.send({
      topic: this.dlqTopic,
      messages: [dlqMessage]
    });
  }
}
```

## Troubleshooting

### Common Issues & Solutions

#### High Consumer Lag
```bash
# Check consumer group status
kafka-consumer-groups --bootstrap-server localhost:9102 \
  --group image-generation-group \
  --describe

# Solutions:
# 1. Increase consumer instances
# 2. Optimize message processing time
# 3. Increase partition count (requires rebalancing)
```

#### Under-Replicated Partitions
```bash
# Check cluster health
kafka-topics --bootstrap-server localhost:9102 \
  --describe \
  --under-replicated-partitions

# Solutions:
# 1. Check broker health
# 2. Verify network connectivity
# 3. Check disk space and I/O
```

#### Memory Issues
```bash
# Monitor JVM heap usage
jstat -gc <kafka-pid> 1s

# Tune GC settings
export KAFKA_JVM_PERFORMANCE_OPTS="-XX:+UseG1GC -XX:MaxGCPauseMillis=20"
```

### Log Analysis
```bash
# Enable debug logging for specific components
log4j.logger.kafka.controller=DEBUG
log4j.logger.kafka.producer.async.DefaultEventHandler=DEBUG
log4j.logger.kafka.request.logger=DEBUG
```

## Conclusion

Following these best practices ensures:
- **Reliability**: Exactly-once semantics and fault tolerance
- **Performance**: Optimal throughput and latency
- **Security**: Proper authentication and authorization
- **Maintainability**: Clear code patterns and monitoring
- **Scalability**: Efficient resource utilization and partitioning

Keep monitoring Kafka releases and community updates, as best practices continue to evolve with new features and performance improvements.

---

**Last Updated**: January 2025  
**Kafka Version**: 3.8+ with KRaft Mode  
**Target Environment**: Production-grade microservices architecture
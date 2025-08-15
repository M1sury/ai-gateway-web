-- AI Gateway Database Schema
-- 创建数据库
CREATE DATABASE IF NOT EXISTS ai_gateway;
USE ai_gateway;

-- 1. 站点表 (sites)
CREATE TABLE sites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL COMMENT '站点名称',
    url VARCHAR(512) NOT NULL COMMENT 'API基础URL',
    api_key VARCHAR(255) NOT NULL COMMENT '站点API密钥',
    health_endpoint VARCHAR(255) DEFAULT '/health' COMMENT '健康检查端点',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    status_reason TEXT COMMENT '状态原因描述',
    last_checked_at TIMESTAMP NULL COMMENT '最后检查时间',
    response_time INT DEFAULT 0 COMMENT '响应时间(毫秒)',
    health_status ENUM('healthy', 'warning', 'error') DEFAULT 'healthy' COMMENT '健康状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active_status (is_active, health_status),
    INDEX idx_last_checked (last_checked_at)
) COMMENT='公益站点表';

-- 2. 统一访问密钥表 (unified_keys)
CREATE TABLE unified_keys (
    id INT PRIMARY KEY AUTO_INCREMENT,
    api_key VARCHAR(64) UNIQUE NOT NULL COMMENT '生成的统一API密钥',
    user_label VARCHAR(255) NOT NULL COMMENT '用户标识标签',
    key_type ENUM('production', 'development', 'testing', 'mobile') DEFAULT 'production' COMMENT '密钥类型',
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    usage_count_daily INT DEFAULT 0 COMMENT '今日使用次数',
    usage_count_total INT DEFAULT 0 COMMENT '总使用次数',
    last_used_at TIMESTAMP NULL COMMENT '最后使用时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_api_key (api_key),
    INDEX idx_enabled (is_enabled),
    INDEX idx_last_used (last_used_at)
) COMMENT='统一访问密钥表';

-- 3. 请求日志表 (request_logs) - 可选，用于统计
CREATE TABLE request_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    unified_key_id INT,
    target_site_id INT,
    method VARCHAR(10) NOT NULL,
    endpoint VARCHAR(512) NOT NULL,
    response_status INT,
    response_time INT COMMENT '响应时间(毫秒)',
    request_size INT COMMENT '请求大小(字节)',
    response_size INT COMMENT '响应大小(字节)',
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_unified_key (unified_key_id),
    INDEX idx_target_site (target_site_id),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (unified_key_id) REFERENCES unified_keys(id) ON DELETE SET NULL,
    FOREIGN KEY (target_site_id) REFERENCES sites(id) ON DELETE SET NULL
) COMMENT='请求日志表';

-- 4. 系统配置表 (system_config) - 可选
CREATE TABLE system_config (
    id INT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='系统配置表';

-- 插入一些初始配置
INSERT INTO system_config (config_key, config_value, description) VALUES
('health_check_interval', '5', '健康检查间隔(分钟)'),
('max_response_time', '30000', '最大响应时间(毫秒)'),
('retry_attempts', '3', '失败重试次数'),
('daily_request_limit', '10000', '每日请求限制');

-- 插入示例数据
INSERT INTO sites (name, url, api_key, health_endpoint, is_active) VALUES
('CharityAI Central', 'https://api.charityai.org', 'sk-charity-demo-key-123', '/health', TRUE),
('GoodAI Hub', 'https://api.goodai.org', 'sk-goodai-demo-key-456', '/status', TRUE),
('OpenCharity AI', 'https://api.opencharity.ai', 'sk-opencharity-demo-key-789', '/health', TRUE);

INSERT INTO unified_keys (api_key, user_label, key_type, is_enabled) VALUES
('ag_prod_k8x9w2m7n3q5r1p6t4y7u2i5o8p1q4', 'Production App Key', 'production', TRUE),
('ag_dev_h7j4k9l2m8n5q3p1w6e9r2t5y8u1i4', 'Development Testing', 'development', TRUE),
('ag_test_x3c6v9b2n4m7q8k5l2p5s8d1f4g7h0', 'Testing Environment', 'testing', TRUE);
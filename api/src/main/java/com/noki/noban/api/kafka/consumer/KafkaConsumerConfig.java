package com.noki.noban.api.kafka.consumer;

import java.util.Map;

import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.config.KafkaListenerContainerFactory;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;
import org.springframework.kafka.listener.ConcurrentMessageListenerContainer;
import org.springframework.kafka.support.serializer.JsonDeserializer;
import org.springframework.boot.autoconfigure.kafka.KafkaProperties;
import org.springframework.boot.ssl.SslBundles;

import com.noki.noban.api.dto.internal.WelcomeEmail;

@Configuration 
public class KafkaConsumerConfig {

    @Bean
    public ConsumerFactory<String, WelcomeEmail> welcomeEmailConsumerFactory(
            KafkaProperties kafkaProperties, SslBundles sslBundles) {
        Map<String, Object> props = kafkaProperties.buildConsumerProperties(sslBundles);
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, JsonDeserializer.class);
        props.put(JsonDeserializer.TRUSTED_PACKAGES, "com.noki.noban.api.dto.internal");
        props.put(JsonDeserializer.VALUE_DEFAULT_TYPE, WelcomeEmail.class.getName());
        props.put(JsonDeserializer.USE_TYPE_INFO_HEADERS, false);
        return new DefaultKafkaConsumerFactory<>(props);
    }

    @Bean
    KafkaListenerContainerFactory<ConcurrentMessageListenerContainer<String, WelcomeEmail>>
            welcomeEmailListenerContainerFactory(
                    ConsumerFactory<String, WelcomeEmail> welcomeEmailConsumerFactory) {
        var factory = new ConcurrentKafkaListenerContainerFactory<String, WelcomeEmail>();
        factory.setConsumerFactory(welcomeEmailConsumerFactory);
        return factory;
    }
}

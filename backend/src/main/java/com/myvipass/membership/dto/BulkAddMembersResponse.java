package com.myvipass.membership.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response DTO for bulk add members operation.
 * 
 * <p>Contains summary of successful and failed additions.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BulkAddMembersResponse {

    /**
     * Total number of emails processed
     */
    private int totalProcessed;

    /**
     * Number of successfully added members
     */
    private int successCount;

    /**
     * Number of failed additions
     */
    private int failedCount;

    /**
     * List of successfully added members
     */
    private List<MemberResult> successful;

    /**
     * List of failed member additions with error messages
     */
    private List<MemberResult> failed;

    /**
     * Individual member result
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MemberResult {
        /**
         * Email address
         */
        private String email;

        /**
         * Error message (only for failed additions)
         */
        private String error;

        /**
         * Created membership ID (only for successful additions)
         */
        private Long membershipId;
    }
}

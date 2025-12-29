package com.myvipass.common.enums;

/**
 * Visitor conduct assessment by security personnel.
 * 
 * <p>Security officers assess visitor behavior during or after their visit.</p>
 * 
 * <p><b>Behavior Rules:</b></p>
 * <ul>
 *   <li><b>NORMAL:</b> Standard behavior, remark optional, can share with host</li>
 *   <li><b>BAD:</b> Concerning behavior, remark optional, can share with host</li>
 *   <li><b>ALARM:</b> Serious incident, remark MANDATORY, Domain Chief Admin notified</li>
 * </ul>
 */
public enum Conduct {
    
    /**
     * Normal, acceptable behavior
     */
    NORMAL,
    
    /**
     * Problematic or concerning behavior
     */
    BAD,
    
    /**
     * Security alarm - serious incident requiring immediate attention
     */
    ALARM
}

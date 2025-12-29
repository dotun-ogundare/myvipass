package com.myvipass.common.enums;

/**
 * Checkout mode for visitor exit.
 * 
 * <ul>
 *   <li><b>NORMAL:</b> Visitor checked out using their access code/QR</li>
 *   <li><b>MANUAL:</b> Security officer manually checked out the visitor</li>
 * </ul>
 */
public enum CheckoutMode {
    
    /**
     * Visitor scanned QR/SMS code to check out
     */
    NORMAL,
    
    /**
     * Security officer manually initiated checkout
     */
    MANUAL
}

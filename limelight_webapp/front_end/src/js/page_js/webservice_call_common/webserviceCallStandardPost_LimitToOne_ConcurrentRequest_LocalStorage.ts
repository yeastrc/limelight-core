/**
 * webserviceCallStandardPost_LimitToOne_ConcurrentRequest_LocalStorage.ts
 *
 *  Flag with timestamp in browser Local Storage: Limit webserviceCallStandardPost to ONE concurrent webservice call.
 *
 *  Set when a webservice call fails in a way that suggests the browser/network cannot handle the concurrent calls:
 *      - fetch() rejects (Network error. Same as HTTP Status Code 0 in jQuery/XMLHttpRequest)
 *      - HTTP Status Code 0
 *      - HTTP Status Code 200 (response.ok) AND reading the response body failed
 *
 *  Local Storage is shared by all browser tabs for this Limelight server.
 *  The flag is read ONCE when the page is loaded (NOT on every webservice call)
 *  so it applies to Limelight pages loaded after it is set, in any tab, until it expires.
 *  Pages already loaded in other tabs are NOT changed.
 *
 *  The flag expires _LIMIT_TO_ONE__DURATION_MILLISECONDS after it is set.
 */


const _LOCAL_STORAGE_KEY__limelight_webservice_call_limit_to_one_concurrent_request = "limelight_webservice_call_limit_to_one_concurrent_request"

const _LIMIT_TO_ONE__DURATION_MILLISECONDS = 12 * 60 * 60 * 1000;  // 12 hours

/**
 *  true after 'pagehide' event.  The browser cancels in progress fetch() calls when the page is unloaded,
 *  which can look like a network error, so do NOT set the flag while the page is being unloaded.
 */
let _pageIsHidden_Unloading = false

window.addEventListener( "pagehide", () => {
    _pageIsHidden_Unloading = true
} )
window.addEventListener( "pageshow", () => {
    _pageIsHidden_Unloading = false  // Page restored from Back/Forward Cache
} )

/**
 * Call ONCE on page load.  Removes the flag from Local Storage if expired or not valid.
 *
 * @returns true if flag is set in Local Storage and not expired
 */
export const webserviceCallStandardPost_LimitToOne_ConcurrentRequest_LocalStorage__get_LimitToOne_ConcurrentRequest = function () : boolean {

    try {
        const storedValueJSON = window.localStorage.getItem( _LOCAL_STORAGE_KEY__limelight_webservice_call_limit_to_one_concurrent_request )
        if ( ! storedValueJSON ) {
            return false
        }

        let storageValue: Internal__Root__LocalStorageObject = null
        try {
            storageValue = JSON.parse( storedValueJSON );
        } catch ( e ) {
            //  Not valid JSON.  Treat as not set.
        }

        if ( storageValue
            && storageValue.limitToOne_ConcurrentRequest
            && Number.isFinite( storageValue.expires_Timestamp_Milliseconds )
            && storageValue.expires_Timestamp_Milliseconds > Date.now() ) {

            return true
        }

        //  Expired or not valid so remove
        window.localStorage.removeItem( _LOCAL_STORAGE_KEY__limelight_webservice_call_limit_to_one_concurrent_request )

    } catch ( e ) {
        //  Local Storage not available.  Treat as not set.
    }

    return false
}

/**
 * Set flag in Local Storage, expiring _LIMIT_TO_ONE__DURATION_MILLISECONDS from now.
 *
 * @returns true if flag was set.  false if page is being unloaded (flag NOT set)
 */
export const webserviceCallStandardPost_LimitToOne_ConcurrentRequest_LocalStorage__set_LimitToOne_ConcurrentRequest = function ( { reason_ForLog } : { reason_ForLog: string } ) : boolean {

    if ( _pageIsHidden_Unloading ) {
        //  Failure is likely from browser cancelling fetch() since page is being unloaded so do NOT set the flag
        return false
    }

    console.warn( "Limiting webservice calls to ONE concurrent call for Limelight pages loaded in the next 12 hours in this browser. Reason: " + reason_ForLog )

    try {
        const storageValue: Internal__Root__LocalStorageObject = {
            limitToOne_ConcurrentRequest: true,
            expires_Timestamp_Milliseconds: Date.now() + _LIMIT_TO_ONE__DURATION_MILLISECONDS
        }
        const storedValueJSON = JSON.stringify( storageValue );

        window.localStorage.setItem( _LOCAL_STORAGE_KEY__limelight_webservice_call_limit_to_one_concurrent_request, storedValueJSON )
    } catch ( e ) {
        //  Local Storage not available.  Caller still limits the current page.
        console.warn( "Failed to save flag to Local Storage to limit webservice calls to ONE concurrent call. ", e )
    }

    return true
}


interface Internal__Root__LocalStorageObject {
    limitToOne_ConcurrentRequest: boolean
    expires_Timestamp_Milliseconds: number
}

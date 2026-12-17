import { AbstractPage } from "./AbstractPage.js";

export default class ProjectsPage extends AbstractPage {

    baseUrl = "/projects";

    constructor( page ) {
        super( page );
        this.dialogLoc = page.getByRole( "dialog" );
        this.nameInputLoc = this.dialogLoc.getByLabel( "User name" );
        this.submitBtnLoc = this.dialogLoc.getByRole( "button", { name: "Submit" } );
        // the combobox input sits under the selected value, which takes the clicks
        this.envSelectLoc = this.dialogLoc.locator( ".ant-select-selector" );
        this.nameHeaderLoc = page.getByRole( "columnheader" ).filter( { hasText: /^Name$/ } );
        this.confirmYesBtnLoc = page.locator( ".ant-popconfirm" ).getByRole( "button", { name: "Yes" } );
        this.envFilterBtnLoc = page.getByRole( "columnheader", { name: "Environment" } ).getByRole( "button" );
        this.filterDropdownLoc = page.locator( ".ant-table-filter-dropdown" );
        this.filterOptionLoc = this.filterDropdownLoc.getByRole( "menuitem" );
        this.filterResetBtnLoc = this.filterDropdownLoc.getByRole( "button", { name: "Reset" } );
        this.filterOkBtnLoc = this.filterDropdownLoc.getByRole( "button", { name: "OK" } );
        // second column of the body rows, the header row has no cells
        this.envCellLoc = page.locator( ".ant-table-tbody tr.ant-table-row td:nth-child(2)" );
        this.nextPageBtnLoc = page.getByRole( "listitem", { name: "Next Page" } );
    }

    rowLoc( name ) {
        return this.page.getByRole( "row" ).filter( { hasText: name } );
    }

    pageBtnLoc( num ) {
        return this.page.getByRole( "listitem", { name: String( num ), exact: true } );
    }

    selectOptionLoc( text ) {
        return this.page.locator( ".ant-select-item-option" ).filter( { hasText: text } );
    }

    async filterByEnv( env ) {
        await this.envFilterBtnLoc.click();
        await this.filterOptionLoc.filter( { hasText: env } ).click();
        await this.filterOkBtnLoc.click();
    }

    async resetFilter() {
        await this.envFilterBtnLoc.click();
        await this.filterResetBtnLoc.click();
        await this.filterOkBtnLoc.click();
    }
}
